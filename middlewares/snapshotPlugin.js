import crypto from 'crypto';
import mongoose from 'mongoose';
import Snapshot from '../models/Snapshot/Snapshot.js';


function computeHash(obj) {
  return crypto.createHash('sha256').update(JSON.stringify(obj)).digest('hex');
}

/**
 * options:
 *  - entity: string     → nom logique ('league','match','player'...)
 *  - pick: string[] | (docObj)=>any  → sous-ensemble de champs à “snapshoter”
 */
export default function snapshotPlugin(schema, { entity, pick } = {}) {
  const entityType = entity || schema?.options?.collection || 'entity';

  // Permet d’attacher des métadonnées de scraping avant save()
  schema.methods.setScrapeMeta = function(meta = {}) {
    this.__scrapeMeta = {
      operation: meta.operation || 'save',
      source_url: meta.source_url || undefined,
      fetched_at: meta.fetched_at || undefined,
    };
    return this;
  };

  function buildPayload(doc) {
    const base = doc.toObject({ depopulate: true, getters: false, versionKey: false });
    if (Array.isArray(pick)) {
      return Object.fromEntries(pick.map(k => [k, base[k]]));
    }
    if (typeof pick === 'function') {
      return pick(base);
    }
    return base;
  }

  async function maybeWriteSnapshot(doc, op = 'save') {
    if (!doc?._id) return;
    const payload = buildPayload(doc);
    const hash = computeHash(payload);

    // récupère le dernier snapshot; si hash identique, on évite le doublon
    const last = await Snapshot.findOne(
      { entity_type: entityType, entity_id: doc._id },
      { hash: 1 }
    ).sort({ snapshot_at: -1 }).lean();

    if (last?.hash === hash) return; // rien n'a changé

    const meta = doc.__scrapeMeta || {};
    await Snapshot.create({
      entity_type: entityType,
      entity_id: doc._id,
      payload,
      hash,
      operation: meta.operation || op,
      source_url: meta.source_url,
      fetched_at: meta.fetched_at
    });
  }

  // Post hooks sur différents chemins d’écriture
  schema.post('save', async function(doc) { await maybeWriteSnapshot(doc, 'save'); });

  schema.post('insertMany', async function(docs) {
    await Promise.all((docs || []).map(d => maybeWriteSnapshot(d, 'create')));
  });

  // findOneAndUpdate → bien passer { new: true } dans l’appel
  schema.post('findOneAndUpdate', async function(doc) {
    if (doc) await maybeWriteSnapshot(doc, 'update');
  });
}
