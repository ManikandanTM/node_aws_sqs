import 'dotenv/config'
import * as path from 'path';
import * as fs from 'fs';
import * as http from 'http';
import * as https from 'https';
import express from "express";
import cors from "cors";
import helmet from 'helmet';
import mongoose from 'mongoose';
import mainRoutes from './routes/webRoutes.js';

const __dirname = path.resolve();
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.set('port', process.env.API_PORT || 3001);
app.use(helmet());

app.use("/api/", mainRoutes);

app.get("/", (req, res) => {
    return res.status(404).json({ status_code: 200, message: "Everthing is OKAY" });
});

app.all("*", (req, res) => {
    return res.status(404).json({ status_code: 404, message: "Invalid Route" });
});

const dbOptions = {
    useNewUrlParser: true,
    useUnifiedTopology: true
};

await mongoose.connect(process.env.MONGODB_URI, dbOptions).then(() => { console.log("MongoDB is connected") },
    (err) => {
        logger.error("Cannot connect to the mongodb" + err);
    }
);

let server = http.createServer(app);

if (process.env.SSL === "1") {
    // load ssl certificates
    let privateKey = fs.readFileSync("");
    let certificate = fs.readFileSync("");
    let ca = fs.readFileSync("");
    const sslOptions = {
        key: privateKey,
        cert: certificate,
        ca: ca
    };
    server = https.createServer(sslOptions, app);
}

server.listen(app.get('port'), () => console.log(`Server is running on: ${app.get('port')}`));