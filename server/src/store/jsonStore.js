/**
 * 아주 단순한 JSON 파일 저장소.
 * MVP 단계에서 DB 설치 없이 동작하도록 만든 것으로, 한 프로세스에서만 쓴다.
 * 실제 운영 시에는 같은 메서드를 가진 DB 어댑터(PostgreSQL 등)로 교체한다.
 */
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const EMPTY = () => ({ users: [], meals: [], recommendations: [], feedback: [] });

export class JsonStore {
  constructor(file) {
    this.file = file;
    this.data = this.#load();
  }

  #load() {
    if (!this.file || !fs.existsSync(this.file)) return EMPTY();
    try {
      return { ...EMPTY(), ...JSON.parse(fs.readFileSync(this.file, 'utf8')) };
    } catch {
      return EMPTY();
    }
  }

  #save() {
    if (!this.file) return; // 메모리 모드 (테스트)
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2));
    fs.renameSync(tmp, this.file);
  }

  insert(collection, doc) {
    const row = { id: randomUUID(), createdAt: new Date().toISOString(), ...doc };
    this.data[collection].push(row);
    this.#save();
    return row;
  }

  get(collection, id) {
    return this.data[collection].find((d) => d.id === id) ?? null;
  }

  find(collection, predicate = () => true) {
    return this.data[collection].filter(predicate);
  }

  update(collection, id, patch) {
    const row = this.get(collection, id);
    if (!row) return null;
    Object.assign(row, patch, { updatedAt: new Date().toISOString() });
    this.#save();
    return row;
  }
}
