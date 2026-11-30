const { GalleryAlbum } = require("../models");
const { asyncHandler, HttpError } = require("../utils/errors");
const { absoluteUrl } = require("../utils/serialize");
const { toSlug, isObjectId } = require("../utils/slug");
const { collectFiles, removeFiles, storedUrl, deleteLocal } = require("../utils/upload");
const { record, clonePlain, diffObjects, createChanges, deleteChanges, targetFrom } = require("../utils/audit");

const VIDEO_TYPES = new Set(["video/mp4", "video/webm"]);
const MAX_MEDIA = 200;

function text(value) {
  return { en: String(value?.en || "").trim(), kn: String(value?.kn || "").trim() };
}

function mediaView(item) {
  return { id: String(item._id), type: item.type, url: absoluteUrl(item.url), caption: text(item.caption) };
}

function coverOf(doc) {
  const photos = doc.media.filter((item) => item.type === "photo");
  const chosen = photos.find((item) => String(item._id) === doc.coverMediaId) || photos[0];
  return chosen ? absoluteUrl(chosen.url) : "";
}

function summaryView(doc) {
  return {
    id: String(doc._id),
    slug: doc.slug,
    title: text(doc.title),
    venue: text(doc.venue),
    description: text(doc.description),
    eventDate: doc.eventDate,
    published: doc.published,
    featureOnHome: doc.featureOnHome,
    highlightText: text(doc.highlightText),
    coverMediaId: doc.coverMediaId,
    cover: coverOf(doc),
    photoCount: doc.media.filter((item) => item.type === "photo").length,
    videoCount: doc.media.filter((item) => item.type === "video").length,
  };
}

function fullView(doc) {
  return { ...summaryView(doc), media: doc.media.map(mediaView) };
}

async function findAlbum(id) {
  const doc = isObjectId(id) ? await GalleryAlbum.findById(id) : null;
  if (!doc) throw new HttpError(404, "Album not found");
  return doc;
}

function findMedia(doc, mediaId) {
  const item = doc.media.find((entry) => String(entry._id) === mediaId);
  if (!item) throw new HttpError(404, "Photo or video not found");
  return item;
}

/** Only these fields may be set by the client; the media list has its own endpoints. */
function albumFields(body = {}) {
  const title = text(body.title);
  if (!title.en) throw new HttpError(400, "Title (English) is required");
  const eventDate = String(body.eventDate || "");
  if (eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    throw new HttpError(400, "Event date must be in YYYY-MM-DD form");
  }
  const flag = (value) => value === true || value === "true";
  return {
    title,
    venue: text(body.venue),
    description: text(body.description),
    eventDate,
    published: flag(body.published),
    featureOnHome: flag(body.featureOnHome),
    highlightText: text(body.highlightText),
  };
}

async function uniqueSlug(title) {
  const base = toSlug(title) || "album";
  let slug = base;
  for (let n = 2; await GalleryAlbum.exists({ slug }); n += 1) slug = `${base}-${n}`;
  return slug;
}

async function keepSingleFeature(doc) {
  if (!doc.featureOnHome) return;
  await GalleryAlbum.updateMany({ _id: { $ne: doc._id } }, { $set: { featureOnHome: false } });
}

function audit(req, action, doc, summary, changes) {
  record(req, { action, resource: "gallery", target: targetFrom(doc), summary, changes });
}

const label = (doc) => `“${doc.title?.en || doc.slug}”`;

async function listAlbums(filter) {
  const docs = await GalleryAlbum.find(filter).sort({ eventDate: -1, createdAt: -1 });
  return docs.map(summaryView);
}

const listPublic = asyncHandler(async (req, res) => {
  res.json(await listAlbums({ published: true }));
});

const getPublic = asyncHandler(async (req, res) => {
  const doc = await GalleryAlbum.findOne({ slug: String(req.params.slug).toLowerCase(), published: true });
  if (!doc) throw new HttpError(404, "Album not found");
  res.json(fullView(doc));
});

const listAdmin = asyncHandler(async (req, res) => {
  res.json(await listAlbums({}));
});

const getAdmin = asyncHandler(async (req, res) => {
  res.json(fullView(await findAlbum(req.params.id)));
});

const create = asyncHandler(async (req, res) => {
  const fields = albumFields(req.body);
  const doc = await GalleryAlbum.create({ ...fields, slug: await uniqueSlug(fields.title.en) });
  await keepSingleFeature(doc);
  audit(req, "create", doc, `Created gallery album ${label(doc)}`, createChanges(doc));
  res.status(201).json(fullView(doc));
});

const update = asyncHandler(async (req, res) => {
  const doc = await findAlbum(req.params.id);
  const before = clonePlain(doc);
  Object.assign(doc, albumFields(req.body));
  await doc.save();
  await keepSingleFeature(doc);
  audit(req, "update", doc, `Updated gallery album ${label(doc)}`, diffObjects(before, clonePlain(doc)));
  res.json(fullView(doc));
});

const remove = asyncHandler(async (req, res) => {
  const doc = await findAlbum(req.params.id);
  const changes = deleteChanges(doc);
  await doc.deleteOne();
  doc.media.forEach((item) => deleteLocal(item.url));
  audit(req, "delete", doc, `Deleted gallery album ${label(doc)}`, changes);
  res.json({ message: "Album deleted" });
});

// One file per request, so a large album never becomes one huge upload.
const addMedia = asyncHandler(async (req, res) => {
  const files = collectFiles(req);
  const file = files[0];
  try {
    if (!file) throw new HttpError(400, "Choose a photo or video to upload");
    const isPhoto = file.mimetype.startsWith("image/");
    if (!isPhoto && !VIDEO_TYPES.has(file.mimetype)) {
      throw new HttpError(400, "Only photos and MP4 or WebM videos can be added");
    }
    const doc = await findAlbum(req.params.id);
    if (doc.media.length >= MAX_MEDIA) throw new HttpError(400, `An album can hold ${MAX_MEDIA} items`);

    const item = { type: isPhoto ? "photo" : "video", url: storedUrl(file) };
    const updated = await GalleryAlbum.findByIdAndUpdate(
      doc._id,
      { $push: { media: item } },
      { new: true, runValidators: true }
    );
    audit(req, "update", updated, `Added a ${item.type} to gallery album ${label(updated)}`, []);
    res.status(201).json(fullView(updated));
  } catch (err) {
    removeFiles(files);
    throw err;
  }
});

const updateMedia = asyncHandler(async (req, res) => {
  const doc = await findAlbum(req.params.id);
  const item = findMedia(doc, req.params.mediaId);
  if (req.body?.caption !== undefined) item.caption = text(req.body.caption);
  if (req.body?.cover === true) {
    if (item.type !== "photo") throw new HttpError(400, "Only a photo can be the cover");
    doc.coverMediaId = String(item._id);
  }
  await doc.save();
  audit(req, "update", doc, `Updated a ${item.type} in gallery album ${label(doc)}`, []);
  res.json(fullView(doc));
});

const reorderMedia = asyncHandler(async (req, res) => {
  const doc = await findAlbum(req.params.id);
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
  const byId = new Map(doc.media.map((item) => [String(item._id), item]));
  if (ids.length !== byId.size || new Set(ids).size !== ids.length || !ids.every((id) => byId.has(id))) {
    throw new HttpError(400, "The album changed. Reload the page and try again.");
  }
  doc.media = ids.map((id) => byId.get(id));
  await doc.save();
  audit(req, "update", doc, `Reordered gallery album ${label(doc)}`, []);
  res.json(fullView(doc));
});

const removeMedia = asyncHandler(async (req, res) => {
  const doc = await findAlbum(req.params.id);
  const item = findMedia(doc, req.params.mediaId);
  const { type, url } = item;
  doc.media.pull(item._id);
  if (doc.coverMediaId === req.params.mediaId) doc.coverMediaId = "";
  await doc.save();
  deleteLocal(url);
  audit(req, "update", doc, `Removed a ${type} from gallery album ${label(doc)}`, []);
  res.json(fullView(doc));
});

module.exports = {
  listPublic,
  getPublic,
  listAdmin,
  getAdmin,
  create,
  update,
  remove,
  addMedia,
  updateMedia,
  reorderMedia,
  removeMedia,
};
