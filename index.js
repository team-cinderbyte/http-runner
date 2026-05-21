const express = require("express");
const { typeFlag } = require("type-flag");
const path = require("path");

const parsed = typeFlag({
    port: Number,
    file: String,
});

const port = parsed.flags.port || 7432;
const filePath = parsed.flags.file;

if (!filePath) {
    console.error("Error: --file argument is required.");
    process.exit(1);
}

const resolvedPath = path.resolve(filePath);

let extension;

try {
    extension = require(resolvedPath);
} catch (err) {
    console.error("Failed to load extension file:", err);
    process.exit(1);
}

const {
    search,
    getInfo,
    getLatest,
    getPopular,
    getPages,
    getChapterList,
} = extension;

const server = express();

server.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

server.get("/search", async (req, res) => {
    try {
        const {
            query = "",
            page = "1",
            sort = "default",
        } = req.query;

        const data = await search(
            String(query),
            Number(page),
            String(sort)
        );

        res.json(data);
    } catch (error) {
        console.error("Search failed:", error);

        res.status(500).json({
            error:
                error instanceof Error
                    ? error.message
                    : "Unknown error",
        });
    }
});

server.get("/info", async (req, res) => {
    try {
        const { id } = req.query;

        const data = await getInfo(String(id));

        res.json(data);
    } catch (error) {
        console.error("Get info failed:", error);

        res.status(500).json({
            error:
                error instanceof Error
                    ? error.message
                    : "Unknown error",
        });
    }
});

server.get("/chapters", async (req, res) => {
    try {
        const { id } = req.query;

        const data = await getChapterList(String(id));

        res.json(data);
    } catch (error) {
        console.error("Get chapter list failed:", error);

        res.status(500).json({
            error:
                error instanceof Error
                    ? error.message
                    : "Unknown error",
        });
    }
});

server.get("/latest", async (req, res) => {
    try {
        const {
            page = "1",
            sort = "default",
        } = req.query;

        const data = await getLatest(
            Number(page),
            String(sort)
        );

        res.json(data);
    } catch (error) {
        console.error("Get latest failed:", error);

        res.status(500).json({
            error:
                error instanceof Error
                    ? error.message
                    : "Unknown error",
        });
    }
});

server.get("/popular", async (req, res) => {
    try {
        const {
            page = "1",
            sort = "default",
        } = req.query;

        const data = await getPopular(
            Number(page),
            String(sort)
        );

        res.json(data);
    } catch (error) {
        console.error("Get popular failed:", error);

        res.status(500).json({
            error:
                error instanceof Error
                    ? error.message
                    : "Unknown error",
        });
    }
});

server.get("/pages", async (req, res) => {
    try {
        const { id, chapter } = req.query;

        const data = await getPages(
            String(id),
            Number(chapter)
        );

        res.json(data);
    } catch (error) {
        console.error("Get pages failed:", error);

        res.status(500).json({
            error:
                error instanceof Error
                    ? error.message
                    : "Unknown error",
        });
    }
});

server.listen(port, () => {
    console.log(
        `Extension runner is listening on port ${port}`
    );

    console.log(
        `Using extension file: ${resolvedPath}`
    );
});