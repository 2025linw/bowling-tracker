pub mod game;
pub mod session;

use std::{
    fmt,
    sync::{LazyLock, Mutex, MutexGuard, PoisonError},
    time::Duration,
};

use rusqlite::{Connection, TransactionBehavior};

const MIGRATIONS: &[&str] = &[include_str!("migrations/001_initial.sql")];

#[derive(Debug)]
pub enum MigrationError {
    Db(rusqlite::Error),
    SchemaTooNew { db_version: u32, known: usize },
}

impl fmt::Display for MigrationError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Db(e) => write!(f, "db error during migration: {e}"),
            Self::SchemaTooNew { db_version, known } => write!(
                f,
                "database schema is version {db_version}, but this build only knows {known} migrations"
            ),
        }
    }
}

impl std::error::Error for MigrationError {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        match self {
            Self::Db(e) => Some(e),
            Self::SchemaTooNew { .. } => None,
        }
    }
}

impl From<rusqlite::Error> for MigrationError {
    fn from(e: rusqlite::Error) -> Self {
        Self::Db(e)
    }
}

/// The single shared connection. Opened (and migrated) once, on first use.
static DB: LazyLock<Mutex<Connection>> = LazyLock::new(|| Mutex::new(connect_db()));

pub(super) fn conn() -> MutexGuard<'static, Connection> {
    DB.lock().unwrap_or_else(PoisonError::into_inner)
}

fn connect_db() -> Connection {
    let mut conn: Connection = Connection::open("bowling.db3").expect("Failed to open database");

    conn.pragma_update(None, "journal_mode", "WAL")
        .expect("Failed to set pragma_journal_mode to 'WAL'");
    conn.pragma_update(None, "foreign_keys", true)
        .expect("Failed to set pragma_foreign_keys to 'true'");

    // Wait instead of failing immediately if another process (e.g. the sqlite3 CLI) holds a lock
    conn.busy_timeout(Duration::from_secs(5))
        .expect("Failed to set busy_timeout");

    migration(&mut conn).expect("Failed to run migration");

    conn
}

pub fn migration(conn: &mut Connection) -> Result<(), MigrationError> {
    let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;

    let version: u32 = tx.pragma_query_value(None, "user_version", |row| row.get(0))?;

    if version as usize > MIGRATIONS.len() {
        return Err(MigrationError::SchemaTooNew {
            db_version: version,
            known: MIGRATIONS.len(),
        });
    }

    for (index, migration) in MIGRATIONS.iter().enumerate().skip(version as usize) {
        tx.execute_batch(migration)?;
        tx.pragma_update(None, "user_version", (index + 1) as i64)?;
    }

    tx.commit()?;
    Ok(())
}
