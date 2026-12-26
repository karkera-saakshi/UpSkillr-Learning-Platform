import { Readable, pipeline } from "stream";
import jwt from "jsonwebtoken";
import Course from "../models/course.js";

export const streamLesson = async (req, res) => {
  const { courseId, lessonId } = req.params;

  // 1. Check the short-lived token
  try {
    const data = jwt.verify(req.query.t, process.env.JWT_SECRET + "stream");
    if (data.lessonId !== lessonId) return res.sendStatus(403);
  } catch {
    return res.sendStatus(401);
  }

  try {
    // 2. Find the video
    const course = await Course.findById(courseId).select("lessons");
    const lesson = course?.lessons.id(lessonId);
    if (!lesson) return res.sendStatus(404);

    // 3. Ask Cloudinary for the same part the browser asked for (seeking)
    const { range } = req.headers;
    const upstream = await fetch(lesson.videoUrl, {
      headers: range ? { Range: range } : {},
    });
    if (!upstream.ok) return res.sendStatus(502);

    // 4. Pass it on to the browser
    res.status(upstream.status);
    for (const name of ["content-type", "content-length", "content-range", "accept-ranges"]) {
      const value = upstream.headers.get(name);
      if (value) res.setHeader(name, value);
    }
    pipeline(Readable.fromWeb(upstream.body), res, () => {});
  } catch (error) {
    console.error("Stream error:", error.message);
    if (!res.headersSent) res.sendStatus(500);
  }
};