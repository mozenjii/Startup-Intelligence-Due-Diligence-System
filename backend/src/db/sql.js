const sql = require("mssql")
require("dotenv").config();

const dbconfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    port: Number(process.env.DB_PORT) || 1433,
    options: {
        encrypt: process.env.DB_ENCRYPT === "true",
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === "true",
    },
};

let pool;
async function getPool(){
    if(!pool){
        pool = await sql.connect(dbconfig);
    }

    return pool;
}

module.exports = {
    sql,
    getPool,
};