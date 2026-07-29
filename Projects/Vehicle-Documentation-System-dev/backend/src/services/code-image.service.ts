import QRCode from "qrcode"; //Importing the qr code features
import bwipjs from "@bwip-js/node";

export async function generateQrCodeBuffer( 
  content: string
): Promise<Buffer> {
  return QRCode.toBuffer(content, { // It just generate the PNG image in the buffer
    type: "png",
    width: 500,
    margin: 2,
    errorCorrectionLevel: "H"
  });
}

export async function generateCode128Buffer( //Generating the Code with version 128
  content: string
): Promise<Buffer> {
  return bwipjs.toBuffer({ //CODE 128 is generated as a PNG 
    bcid: "code128", //Code standart
    text: content,
    scale: 3,
    height: 15,
    includetext: true, //It allows to write record code at the bottom of the barcode
    textxalign: "center",
    paddingwidth: 10,
    paddingheight: 10
  });
}