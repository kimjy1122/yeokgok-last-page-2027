import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function connect(filename){
  const database=new DatabaseSync(filename);
  database.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
  if(!database.prepare("SELECT 1 FROM sqlite_schema WHERE name='people'").get()){
    const schema=readFileSync(new URL('./drizzle/0000_album.sql',import.meta.url),'utf8');
    database.exec('BEGIN IMMEDIATE;'+schema+'\nCOMMIT;');
  }
  if(!database.prepare("SELECT 1 FROM sqlite_schema WHERE name='accounts'").get()){
    const schema=readFileSync(new URL('./drizzle/0001_accounts_votes.sql',import.meta.url),'utf8');
    database.exec('BEGIN IMMEDIATE;'+schema+'\nCOMMIT;');
  }
  if(!database.prepare("SELECT 1 FROM sqlite_schema WHERE name='games'").get()){
    const schema=readFileSync(new URL('./drizzle/0002_games_stickers.sql',import.meta.url),'utf8');
    database.exec('BEGIN IMMEDIATE;'+schema+'\nCOMMIT;');
  }
  const prepare=(sql,...args)=>{
    const stmt=()=>database.prepare(sql);
    return {
      bind:(...values)=>prepare(sql,...values),
      first:async()=>stmt().get(...args)??null,
      all:async()=>({results:stmt().all(...args)}),
      run:async()=>stmt().run(...args),
      raw:()=>/^\s*SELECT\b/i.test(sql)?{results:stmt().all(...args)}:stmt().run(...args)
    };
  };
  return {
    prepare,
    async batch(commands){
      database.exec('BEGIN IMMEDIATE');
      try{const result=commands.map(command=>command.raw());database.exec('COMMIT');return result;}
      catch(err){database.exec('ROLLBACK');throw err;}
    },
    close:()=>database.close()
  };
}
