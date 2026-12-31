import {DatabaseSync} from 'node:sqlite';import fs from 'node:fs';
export function localDB(path=':memory:'){
 let db=new DatabaseSync(path);if(!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='catalog'").get())db.exec(fs.readFileSync('drizzle/0000_initial_catalog.sql','utf8').replaceAll('--> statement-breakpoint',''));
 function prepare(sql){let args=[];return {bind(...a){args=a;return this},async first(){return db.prepare(sql).get(...args)||null},async all(){return {results:db.prepare(sql).all(...args)}},async run(){return db.prepare(sql).run(...args)}}}
 return {prepare,async batch(stmts){db.exec('BEGIN');try{let r=[];for(let s of stmts)r.push(await s.run());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}},close(){db.close()}};
}
