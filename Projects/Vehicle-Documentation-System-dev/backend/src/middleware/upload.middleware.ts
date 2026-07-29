import multer from "multer"; //Multer was importet to generate file uploading operations
import path from "path";
import fs from "fs";  //file system module
import { Request } from "express";

const uploadDirectory = path.resolve( //combine the bottom steps and generate the absolute path 
  process.cwd(), //This part returns the current working directory
  "uploads",  //The subfolder that are going to hold the files
  "vehicles"
);

if (!fs.existsSync(uploadDirectory)) { //This condition is checks is the path exists
  fs.mkdirSync(uploadDirectory, { //creates the directory synchronously
    recursive: true // Just making sure that all nested parent folders (../uploads/vehicle )are created if they are missing 
  });
}

//This code configures where uploaded files should be saved on your server
const storage = multer.diskStorage({ //It just order that to multer about the storing the files in harddisk instead of storing them in the temporary memory
  destination: ( //This is a function that defines a specific folder where the incoming files will be placed
    _request, //The meaning of the underscore is the parameters are available but not going to used inside of that func
    _file,
    callback
  ) => {
    callback(null, uploadDirectory);  //Tells the multer there is no errors (nulls), and tells where to put the file (uploadDirectory)
  },

  filename: (
    _request,
    file,
    callback
  ) => {
    const extension 
    = path.extname( //In here path.extname is getting the extension of the file like (.PNG)
        file.originalname).toLowerCase(); //And in here we are converting it to the lowerCases (.png)

    const safeBaseName = path
      .basename(file.originalname, extension) //Here is getting the fileName without the extension
      .replace(/[^a-zA-Z0-9-_]/g, "-") //A regex exp that convert the every not a letter character to the "-"
      .replace(/-+/g, "-"); //Convert each long "-" sequences to the only one "-"


    const uniqueSuffix = `${Date.now()}-${Math.round( 
        /*
        The aim of this is generating a 
        uniqueSuffix for the each uploaded file in order to prevent any conflict when there are more 
        than one file uploaded with the same name
        */

      Math.random() * 1_000_000
    )}`;

    callback(
      null,
      `${safeBaseName}-${uniqueSuffix}${extension}`
    );
  }
});

const allowedMimeTypes = new Set([
    /*
    It declares that only these four specific file types are allowed in your application
    */
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf"
]);

function fileFilter(
  _request: Request,
  file: Express.Multer.File,
  callback: multer.FileFilterCallback
): void {
  if (!allowedMimeTypes.has(file.mimetype)) {
    callback(
      new Error(
        "Only JPG, PNG, WEBP and PDF files are allowed."
      )
    );
    return;
  }

  callback(null, true);
}

export const uploadVehicleFile = multer({
  storage,
  fileFilter,
  limits: {
    files: 1,
    fileSize: 10 * 1024 * 1024 //Makes the max file size is 10 MB
  }
});