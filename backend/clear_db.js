const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, 'data', 'narratives.db'));
db.prepare('DELETE FROM sessions').run();
db.prepare('DELETE FROM users').run();
db.prepare('DELETE FROM attachments').run();
console.log('Database cleared successfully.');
db.close();
