// pages/api/schools.js
import { pool } from "../../lib/db";
import formidable from "formidable";
import fs from "fs";
import path from "path";

export const config = {
  api: {
    bodyParser: false, // required for formidable to work
  },
};

export default async function handler(req, res) {
  if (req.method === "POST") {
    const form = formidable({ multiples: false });

    form.parse(req, async (err, fields, files) => {
      if (err) {
        console.error("Form parse error:", err);
        return res.status(500).json({ error: "Form parse error" });
      }

      // Helpful debug logging (you can remove later)
      console.log("FORM FIELDS:", fields);
      console.log("FORM FILES:", files);

      // Normalize field values (formidable can return arrays)
      const getVal = (v) => (Array.isArray(v) ? v[0] : v || "");

      const name = getVal(fields.name);
      const address = getVal(fields.address);
      const city = getVal(fields.city);
      const state = getVal(fields.state);
      const contact = getVal(fields.contact);
      const email_id = getVal(fields.email_id);

      // get file (support different keys/forms)
      const uploaded = files.image || files.file || files.photo;
      const imageFile = Array.isArray(uploaded) ? uploaded[0] : uploaded;

      let fileName = null;

      if (imageFile) {
        try {
          const uploadDir = path.join(process.cwd(), "public", "schoolImages");
          if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

          // graceful fallback for filename prop (newer/older formidable versions)
          const original = imageFile.originalFilename || imageFile.newFilename || "upload.jpg";
          fileName = `${Date.now()}-${original}`;

          const destPath = path.join(uploadDir, fileName);

          // move the temp file to public folder
          fs.renameSync(imageFile.filepath || imageFile.file, destPath);
        } catch (fsErr) {
          console.error("File save error:", fsErr);
          return res.status(500).json({ error: "Failed to save uploaded file" });
        }
      }

      // Insert into DB - wrap in try/catch to surface DB errors
      try {
        const sql =
          "INSERT INTO schools (name, address, city, state, contact, image, email_id) VALUES (?, ?, ?, ?, ?, ?, ?)";
        const params = [name, address, city, state, contact, fileName, email_id];
        const [result] = await pool.query(sql, params);

        return res.status(200).json({ success: true, id: result.insertId });
      } catch (dbErr) {
        console.error("DB Insert Error:", dbErr);
        return res.status(500).json({ error: "Database insert failed", details: dbErr.message });
      }
    });
  } else if (req.method === "GET") {
    try {
      const [rows] = await pool.query("SELECT * FROM schools ORDER BY id DESC");
      // return rows directly (image column contains filename)
      return res.status(200).json(rows);
    } catch (dbErr) {
      console.error("DB Select Error:", dbErr);
      return res.status(500).json({ error: "Database read failed" });
    }
  } else {
    res.setHeader("Allow", ["GET", "POST"]);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}







// import { pool } from "../../lib/db";
// import formidable from "formidable";
// import fs from "fs";
// import path from "path";

// export const config = {
//   api: {
//     bodyParser: false,
//   },
// };

// export default async function handler(req, res) {
//   if (req.method === "POST") {
//     const form = formidable({ multiples: false });

//     form.parse(req, async (err, fields, files) => {
//       if (err) return res.status(500).json({ error: err.message });

//       // Ensure single values
//       const name = fields.name?.[0] || "";
//       const address = fields.address?.[0] || "";
//       const city = fields.city?.[0] || "";
//       const state = fields.state?.[0] || "";
//       const contact = fields.contact?.[0] || "";
//       const email_id = fields.email_id?.[0] || "";

//       // File upload
//       const imageFile = files.image?.[0];
//       let fileName = null;

//       if (imageFile) {
//         const uploadDir = path.join(process.cwd(), "/public/schoolImages");
//         if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

//         fileName = Date.now() + "-" + imageFile.originalFilename;
//         const filePath = path.join(uploadDir, fileName);
//         fs.renameSync(imageFile.filepath, filePath);
//       }

//       try {
//         await pool.query(
//           "INSERT INTO schools (name, address, city, state, contact, image, email_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
//           [name, address, city, state, contact, fileName, email_id]
//         );
//         res.status(200).json({ success: true });
//       } catch (dbErr) {
//         res.status(500).json({ error: dbErr.message });
//       }
//     });
//   } else if (req.method === "GET") {
//     try {
//       const [rows] = await pool.query("SELECT * FROM schools");
//       res.status(200).json(rows);
//     } catch (dbErr) {
//       res.status(500).json({ error: dbErr.message });
//     }
//   } else {
//     res.status(405).end();
//   }
// }





// // import { pool } from "../../lib/db";
// // import formidable from "formidable";
// // import fs from "fs";
// // import path from "path";


// // export const config = {
// // api: {
// // bodyParser: false,
// // },
// // };


// // export default async function handler(req, res) {
// // if (req.method === "POST") {
// // const form = formidable({ multiples: false });


// // form.parse(req, async (err, fields, files) => {
// // if (err) return res.status(500).json({ error: err.message });


// // const { name, address, city, state, contact, email_id } = fields;
// // const imageFile = files.image;


// // const uploadDir = path.join(process.cwd(), "/public/schoolImages");
// // if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });


// // const fileName = Date.now() + "-" + imageFile.originalFilename;
// // const filePath = path.join(uploadDir, fileName);
// // fs.renameSync(imageFile.filepath, filePath);


// // await pool.query(
// // "INSERT INTO schools (name, address, city, state, contact, image, email_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
// // [name, address, city, state, contact, fileName, email_id]
// // );


// // res.status(200).json({ success: true });
// // });
// // } else if (req.method === "GET") {
// // const [rows] = await pool.query("SELECT * FROM schools");
// // res.status(200).json(rows);
// // } else {
// // res.status(405).end();
// // }
// // }