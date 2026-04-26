import { MongoClient, Db, ObjectId, type Collection, type WithId, type Document } from 'mongodb';

const MONGO_URL = process.env.DATABASE_URL!;
const DB_NAME = 'snippet-workspace';

const globalForMongo = globalThis as unknown as {
  _mongoClient: MongoClient | undefined;
};

function getClient(): MongoClient {
  if (!globalForMongo._mongoClient) {
    globalForMongo._mongoClient = new MongoClient(MONGO_URL);
  }
  return globalForMongo._mongoClient;
}

export const client = getClient();
export const mongodb: Db = client.db(DB_NAME);

// Typed collections
export const users = () => mongodb.collection('user');
export const sessions = () => mongodb.collection('session');
export const accounts = () => mongodb.collection('account');
export const verifications = () => mongodb.collection('verification');
export const workspaces = () => mongodb.collection('workspace');
export const chats = () => mongodb.collection('chat');
export const messages = () => mongodb.collection('message');
export const artifacts = () => mongodb.collection('artifact');
export const artifactVersions = () => mongodb.collection('artifactVersion');
export const runs = () => mongodb.collection('run');
export const folders = () => mongodb.collection('folder');
export const snapshots = () => mongodb.collection('snapshot');

// Helper to create ObjectId
export { ObjectId };

// Helper to serialize mongo docs (convert _id to id string)
export function serialize<T extends Document>(doc: WithId<T>): T & { id: string } {
  const { _id, ...rest } = doc;
  return { id: _id.toHexString(), ...rest } as unknown as T & { id: string };
}

export function serializeMany<T extends Document>(docs: WithId<T>[]): (T & { id: string })[] {
  return docs.map(serialize);
}
