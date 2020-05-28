/**
 * Copyright 2016 Google Inc. All Rights Reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for t`he specific language governing permissions and
 * limitations under the License.
 */
'use strict';

const functions = require('firebase-functions');
const mkdirp = require('mkdirp-promise');
const firestore = require('@google-cloud/firestore');
const client = new firestore.v1.FirestoreAdminClient();
const bucket = 'gs://menoo_backup';
// Include a Service Account Key to use a Signed URL
const gcs = require('@google-cloud/storage')({keyFilename: 'service-account-credentials.json'});
const admin = require('firebase-admin');

admin.initializeApp(functions.config().firebase);
const spawn = require('child-process-promise').spawn;
const path = require('path');
const os = require('os');
const fs = require('fs');

const nodemailer = require('nodemailer');
const gmailEmail = 'noreply@menoo.com.uy';
const gmailPassword = 'M3n002019';
const mailTransport = nodemailer.createTransport({
  service: 'gmail',
  host: 'smtp.gmail.com',
  port: 587,
  secure: true,
  auth: {
    user: 'noreply@menoo.com.uy',
    pass: 'M3n002019',
  },
});
const APP_NAME = 'Menoo';


// Thumbnail size
const THUMB_MAX_HEIGHT = 256; // Max height and width of the thumbnail in pixels.
const THUMB_MAX_WIDTH = 512;
const THUMB_PREFIX = 'thumb_'; // Thumbnail prefix added to file names.

// Order status
const STATUS_PENDING = 'pendiente';
const STATUS_COMPLETE = 'servido';

const CREDIT_CARD = 'Tarjeta de Crédito';
const CASH = 'Efectivo';

/**
 * When an image is uploaded in the Storage bucket We generate a thumbnail automatically using
 * ImageMagick.
 * After the thumbnail has been generated and uploaded to Cloud Storage,
 * we write the public URL to the Firebase Realtime Database.
 */
// exports.generateThumbnail = functions.storage.object().onChange(event => {
//   // File and directory paths.
//   const filePath = event.data.name;
//   const contentType = event.data.contentType; // This is the image Mimme type
//   const fileDir = path.dirname(filePath);
//   const fileName = path.basename(filePath);
//   const thumbFilePath = path.normalize(path.join(fileDir, `${THUMB_PREFIX}${fileName}`));
//   const tempLocalFile = path.join(os.tmpdir(), filePath);
//   const tempLocalDir = path.dirname(tempLocalFile);
//   const tempLocalThumbFile = path.join(os.tmpdir(), thumbFilePath);
//
//   // Exit if this is triggered on a file that is not an image.
//   if (!contentType.startsWith('image/')) {
//     console.log('This is not an image.');
//     return null;
//   }
//
//   // Exit if the image is already a thumbnail.
//   if (fileName.startsWith(THUMB_PREFIX)) {
//     console.log('Already a Thumbnail.');
//     return null;
//   }
//
//   // Exit if this is a move or deletion event.
//   if (event.data.resourceState === 'not_exists') {
//     console.log('This is a deletion event.');
//     return null;
//   }
//
//   // Cloud Storage files.
//   const bucket = gcs.bucket(event.data.bucket);
//   const file = bucket.file(filePath);
//   const thumbFile = bucket.file(thumbFilePath);
//   const metadata = {contentType: contentType};
//
//   // Create the temp directory where the storage file will be downloaded.
//   return mkdirp(tempLocalDir).then(() => {
//     // Download file from bucket.
//     return file.download({destination: tempLocalFile});
//   }).then(() => {
//     console.log('The file has been downloaded to', tempLocalFile);
//     // Generate a thumbnail using ImageMagick.
//     return spawn('convert', [
//         tempLocalFile,
//         '-thumbnail',
//         `${THUMB_MAX_WIDTH}x${THUMB_MAX_HEIGHT}^`,
//         '-gravity',
//         'center',
//         '-crop',
//         `${THUMB_MAX_WIDTH}x${THUMB_MAX_HEIGHT}+0+0`,
//         tempLocalThumbFile
//       ], {capture: ['stdout', 'stderr']}
//     );
//
//   }).then(() => {
//     console.log('Thumbnail created at', tempLocalThumbFile);
//     // Uploading the Thumbnail.
//     return bucket.upload(tempLocalThumbFile, {destination: thumbFilePath, metadata: metadata});
//   }).then(() => {
//     console.log('Thumbnail uploaded to Storage at', thumbFilePath);
//     // Once the image has been uploaded delete the local files to free up disk space.
//     fs.unlinkSync(tempLocalFile);
//     fs.unlinkSync(tempLocalThumbFile);
//     // Get the Signed URLs for the thumbnail and original image.
//     const config = {
//       action: 'read',
//       expires: '03-01-2500'
//     };
//     return Promise.all([
//       thumbFile.getSignedUrl(config),
//       file.getSignedUrl(config)
//     ]);
//   }).then(results => {
//     console.log('Got Signed URLs.');
//     const thumbResult = results[0];
//     const originalResult = results[1];
//     const thumbFileUrl = thumbResult[0];
//     const fileUrl = originalResult[0];
//     // Add the URLs to the Database
//     return admin.database().ref('images').push({path: fileUrl, thumbnail: thumbFileUrl});
//   }).then(() => console.log('Thumbnail URLs saved to database.'));
// });

//daily backup
exports.scheduledFirestoreExport = functions.pubsub
                                            .schedule('0 4 * * 7')
                                            .onRun((context) => {
  const databaseName =
    client.databasePath(process.env.GCP_PROJECT, '(default)');

  return client.exportDocuments({
    name: databaseName,
    outputUriPrefix: bucket,
    // Leave collectionIds empty to export all collections
    // or set to a list of collection IDs to export,
    // collectionIds: ['users', 'posts']
    collectionIds: []
    })
  .then(responses => {
    const response = responses[0];
    console.log(`Operation Name: ${response['name']}`);
    return response;
  })
  .catch(err => {
    console.error(err);
    throw new Error('Export operation failed');
  });
});

// listen for new order created then calculate order value
exports.newSubscriberNotification = functions.firestore.document('pushNotifications/{pushNotificationsId}').onCreate( function (event) {
  const data = event.data.data();
  const userId = data.userId;
  const title = data.title;
  const content = data.content;
  const payload = {
    notification: {
        title: title,
        body: content,
    }
  }
  const db = admin.firestore()
  const devicesRef  =  admin.firestore().collection('devices').where('userId', '==', userId);
  return new Promise((resolve, reject)=>{
    devicesRef.get()
    .then(snapshot => {
      if (snapshot.empty) {
        reject("tooo mal");
      }
      var tokens = [];
      snapshot.forEach(doc => {
        const token =  doc.data().token;
        tokens.push( token )
      });
      resolve(admin.messaging().sendToDevice(tokens, payload));
    })
    .catch(err => {
      reject(err);
    });
  })
});

exports.calOrder = functions.firestore.document('orders/{orderId}').onCreate(function (event) {
  // Grab the current value of what was written to the Realtime Database
  const original = event.data.data();

  // log record detail
  console.log('Received order', event.params.orderId);
  console.log('Order data', original);

  let orderToUpdate = original;
  let orderTableOpening = original.tableOpeningId;
  orderToUpdate.id = event.params.orderId;
  orderToUpdate.createdAt = Date.now();

  // calculate order data
  let total = 0;
  let itemDocRef;
  let tableOpeningRef;
  let soldCount = 0;
  let tableOpening;

  //update tableOpenings
  tableOpeningRef = admin.firestore().collection('tableOpenings').doc(original.tableOpeningId);

  original.items.map(item => {
    total += item.subTotal;

    // update item report
    itemDocRef = admin.firestore().collection('items').doc(item.id);
    itemDocRef.get().then(function (snapshot) {
      if (snapshot.exists) {
        soldCount = snapshot.data().soldCount ? snapshot.data().soldCount + item.quantity : item.quantity;
        itemDocRef.update({soldCount: soldCount});
      }
    });
  });

  // send notifications to store
  admin.firestore().collection('notifications').doc(original.store.id).collection('orders').add({
    orderId: event.params.orderId
  });
  // write total to firebase
  // should convert total to float
  return event.data.ref.set({total: total.toFixed(2) / 1}, {merge: true});
});


// listen to order update
exports.calReport = functions.firestore.document('orders/{orderId}').onUpdate(function (event) {
  // Grab the current value of what was written to the Realtime Database
  const newValue = event.data.data();
  // Grab previous value for comparison
  const previousValue = event.data.previous.data();
  // order total value
  const orderTotal = parseFloat(newValue.total);
  const date = new Date();

  console.log('status', newValue.status, previousValue.status);

  // send notification if order's status has changed
  if (newValue.status !== previousValue.status) {

    // notify to user if order has changed status
    if (previousValue.status) {
      admin.firestore().collection('notifications').doc(newValue.userId).collection('orders').add({
        orderId: event.params.orderId
      });
      
    }

    // build report data
    const reportDocRef = admin.firestore().collection('reports').doc(newValue.store.id);
    var reportData;

    reportDocRef.get().then(function (doc) {
      // set initial data
      if (doc.exists) {
        reportData = doc.data();

        if (reportData.order) {
          if (reportData.order[newValue.status]) {
            reportData.order[newValue.status]++;
          } else {
            reportData.order[newValue.status] = 1;
          }

          if (reportData.order[previousValue.status] && (reportData.order[previousValue.status] > 1)) {
            reportData.order[previousValue.status]--;
          } else {
            reportData.order[previousValue.status] = 0;
          }
        } else {
          reportData.order = {};
          reportData.order[newValue.status] = 1;
        }
      } else {
        reportData = {order: {}, sale: {}};
        reportData.order[newValue.status] = 1;
      }

      if (newValue.status == STATUS_COMPLETE) {
        if (reportData.sale.total) {
          reportData.sale.total += orderTotal;
        } else {
          reportData.sale.total = orderTotal;
        }

        const year = date.getFullYear();
        if (reportData.sale[year]) {
          reportData.sale[year].total += orderTotal;
        } else {
          reportData.sale[year] = {
            total: orderTotal
          };
        }

        const month = date.getMonth() + 1;
        if (reportData.sale[year][month]) {
          reportData.sale[year][month].total += orderTotal;
        } else {
          reportData.sale[year][month] = {
            total: orderTotal
          };
        }

        const today = date.getDate();
        if (reportData.sale[year][month][today]) {
          reportData.sale[year][month][today].total += orderTotal;
        } else {
          reportData.sale[year][month][today] = {
            total: orderTotal
          };
        }
      }
    });
    console.log('report', reportData);
    return reportDocRef.set(reportData);
  }
});

// listen to item created
exports.itemOnCreate = functions.firestore.document('items/{itemId}').onCreate(function (event) {
  // Grab the current value of what was written to the Realtime Database
  const original = event.data.data();
  return updateItemCount(original.storeId);
});

// listen to item deleted
exports.itemOnDelete = functions.firestore.document('items/{itemId}').onDelete(function (event) {
  // Grab the previous value of what was written to the Realtime Database
  const original = event.data.previous.data();

  return updateItemCount(original.storeId);
});

// listen for item review then update item & store rating
exports.calRate = functions.firestore.document('items/{itemId}/reviews/{reviewId}').onCreate(function (event) {
  // Grab the current value of what was written to the Realtime Database
  const original = event.data.data();
  var itemDocRef = admin.firestore().collection('items').doc(event.params.itemId);

  // calculate avg rating for item
  itemDocRef.get().then(function (doc) {
    var item = doc.data();
    var storeDocRef = admin.firestore().collection('stores').doc(item.storeId);

    if (item.rateCount) {
      item.rating = (item.rating * item.rateCount + original.rating) / (item.rateCount + 1);
      item.rateCount++;
    } else { // on first time
      item.rating = original.rating;
      item.rateCount = 1;
    }

    itemDocRef.update({
      rating: item.rating.toFixed(2),
      rateCount: item.rateCount
    });

    storeDocRef.get().then(function (storeDoc) {
      var store = storeDoc.data();

      if (store.rateCount) {
        store.rating = (store.rating * store.rateCount + original.rating) / (store.rateCount + 1);
        store.rateCount++;
      } else { // on first time
        store.rating = original.rating;
        store.rateCount = 1;
      }

      storeDocRef.update({
        rating: store.rating.toFixed(2),
        rateCount: store.rateCount
      });
    });
  });

  return true;
});

// update store's itemCount
var updateItemCount = function (storeId) {
  var itemCount = 0;
  var storeDocRef = admin.firestore().collection('stores').doc(storeId);

  return admin.firestore().collection('items').where('storeId', '==', storeId).get().then(function (docs) {
    itemCount = docs.size;
    return storeDocRef.update({itemCount: itemCount});
  });

}

// listen for new booking created and notify
exports.bookingCreation = functions.firestore.document('bookings/{bookingId}').onCreate(function (event) {
  // Grab the current value of what was written to the Realtime Database
  const original = event.data.data();

  // log record detail
  console.log('Received booking', event.params.bookingId);

  // set order number
  var bookingSettingDocRef = admin.firestore().collection('settings').doc('booking');
  bookingSettingDocRef.get().then(doc => {
    let val = 2018000001;
    if (doc.exists) {
      val = doc.data().bookingNumber + 1;
      bookingSettingDocRef.update({bookingNumber: val});
    } else {
      bookingSettingDocRef.set({bookingNumber: val});
    }
    event.data.ref.set({bookingNumber: val}, {merge: true});
  });
});


  // send notifications to store
  // admin.firestore().collection('notifications').doc(original.store.id).collection('orders').add({
  //   orderId: event.params.orderId
  // });


exports.sendEmailReceipt = functions.firestore.document('payments/{paymentId}').onCreate(function (event) {  
  // Grab the current value of what was written to the Realtime Database
  const original = event.data.data();
  //check if it's a tableOpening or a TakeAwayOpening
  var taOrTo = "";
  if(original.tableOpening!=undefined){
    taOrTo =original.tableOpening;
  }else{
    taOrTo = original.taOpening;
  }
  const email = original.user.email; // The email of the user.
  const displayName = original.user.name; // The display name of the user.
  const orders = taOrTo.orders;
  const restaurant = orders[0].store.name;
  const time = original.paymentDate;
  const logo = "https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/Menoo1.png?alt=media&token=f4abbe26-25b2-4bf8-b020-75d7da35ec2c";
  const logoLink = "https://www.menoo.com.uy/"
  const color ="#ff5809";
  var header = `¡${displayName}, gracias por utilizar Menoo!`;
  var detail = `Aquí está el recibo generado por la órden en: ${restaurant} el ${time}`;
  var tableCol1 =  ` <tr> <td align="left" width="75%" style="padding: 6px 12px;font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px;">`;
  var tableCol12 =  ` <tr> <td left="5px" width="75%" style="padding: 6px 12px;font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 14px; line-height: 24px;">`;
  var tableCol2 = `</td> <td align="left" width="25%" style="padding: 6px 12px;font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px;">`;
  var body = `<!DOCTYPE html><html><head> <meta charset="utf-8"> <meta http-equiv="x-ua-compatible" content="ie=edge"> <title>Email Receipt</title> <meta name="viewport" content="width=device-width, initial-scale=1"> <style type="text/css"> body, table, td, a { -ms-text-size-adjust: 100%; /* 1 */ -webkit-text-size-adjust: 100%; /* 2 */ } table, td { mso-table-rspace: 0pt; mso-table-lspace: 0pt; } img { -ms-interpolation-mode: bicubic; } a[x-apple-data-detectors] { font-family: inherit !important; font-size: inherit !important; font-weight: inherit !important; line-height: inherit !important; color: inherit !important; text-decoration: none !important; } div[style*="margin: 16px 0;"] { margin: 0 !important; } body { width: 100% !important; height: 100% !important; padding: 0 !important; margin: 0 !important; } table { border-collapse: collapse !important; } a { color: #1a82e2; } img { height: auto; line-height: 100%; text-decoration: none; border: 0; outline: none; } </style></head><body style="background-color: ${color}"> <div class="preheader" style="display: none; max-width: 0; max-height: 0; overflow: hidden; font-size: 1px; line-height: 1px; color: #fff; opacity: 0;"> </div> <table border="0" cellpadding="0" cellspacing="0" width="100%"> <tr> <td align="center" bgcolor="#D2C7BA"> <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: ${color};"> <tr> <td align="center" valign="top" style="padding: 36px 24px;"><a href=${logoLink}> <img src=${logo} alt="Logo" border="0" width="200" style="display: block; width: 200px; max-width: 200px; min-width: 48px;"></a> </td> </tr> </table> </td> </tr> <tr> <td align="center" bgcolor="#D2C7BA"> <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px;"> <tr> <td align="left" bgcolor="#ffffff" style="padding: 10%;padding-bottom: 0%; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; border-top: 3px solid #d4dadf;"> <h1 style="margin: 0; font-size: 32px; font-weight: 700; letter-spacing: -1px; line-height: 48px;">${header}</h1> </td> </tr> </table> </td> </tr> <tr> <td align="center" bgcolor="#D2C7BA"> <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px;"> <tr> <td align="left" bgcolor="#ffffff" style="padding: 10%;padding-top: 5%; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px;"> <p style="margin: 0;">${detail}</p> </td> </tr> <tr> <td align="left" bgcolor="#ffffff" style="padding: 10%; padding-top:2%; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px;"> <div style=" border: 1px solid #C8C1BF;padding: 3%;"> <h3>TOTAL</h3> <table border="0" cellpadding="0" cellspacing="0" width="100%">`;
  var flag = false;
  var item;
  var itemPrice = 0;
  var variations = "";
  // if(original.rut!=undefined && original.rut!=""){
  //     body+= tableCol1 +`Rut: `+ tableCol2+ original.rut+`</td></tr>`;
  // }
  body+= `<tr> <td align="left" width="75%" style="padding: 6px 12px;font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 46px ; line-height: 24px;"><strong>$U`+ taOrTo.totalToPay+`</strong><br><br></td> </tr>`;
  if(taOrTo.offerCupon!=null){
    body+=  tableCol1 +`Descuentos:<span style="color:#F55330;"> $U`+taOrTo.discountAmmount+`</span></td></tr>`;
    body+=  tableCol1 +`Código de descuento:`+taOrTo.offerCupon.code+`</td></tr>`;
  }

  body+=`</table></div></td><tr><td align="left" bgcolor="#ffffff" style="padding: 10%;padding-top:2%; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px;"><div style=" border: 1px solid #C8C1BF;padding: 4%;"><h3>DETALLE</h3><table border="0" cellpadding="0" cellspacing="0" width="100%">`;

  for (var i = 0; i < orders.length; i++) {

    if(orders[i].status=='servido' || original.taOpening!=undefined){
      flag = true;
      for (var j = 0; j < orders[i].items.length; j++){
        item = orders[i].items[j];
        itemPrice = item.subTotal;
        //check the variations of the order.item, if there is any, set the html string to var to add to body later (to keep hierarchy in the table).
        //this is done first because I need to discount the price from the subtotal, since its already added beforehand and I need the original number.
        if(orders[i].items[j].options!=null){
          for(var h = 0; h< item.options.length;h++){
            variations+=  tableCol12 +` -`+ item.options[h].name+tableCol2+` $U`+ item.options[h].price+`</td></tr>`;
            itemPrice -= item.options[h].price;
          }
        }else{
          variations="";
        }
        //adds the rows to body, now with the price updated!
        body+=  tableCol1 +  item.name+` x`+item.quantity+tableCol2+` $U`+itemPrice+`</td></tr>`;
        body+= variations;
      }
    }
  }
  const extras = taOrTo.extras;
  var extrasString = "";
  if(extras!=null){
    for (var i = 0; i < extras.length; i++) {
          if(extras[i].price>0){
            extrasString+=  tableCol1 +extras[i].name+tableCol2+` $U`+extras[i].price+`</td></tr>`;
         }
      }
  }
  if(extrasString!=""){
    body+= tableCol1 + `<b>Extras:</b></td></tr>` +extrasString;
  }

  if(flag){
    var culteryPrice = taOrTo.culteryPricePerHead;
    var cultery = culteryPrice!= null && culteryPrice > 0;
    var customerQuant = taOrTo.guestQuantity;
    if(original.tableOpening!=undefined){
      taOrTo =original.tableOpening;
    }else{
      taOrTo = original.taOpening;
      cultery = false;
    }
    if(cultery && culteryPrice>0){
      if(customerQuant>1){
        body+=  tableCol1 +`costo por cubiertos `+customerQuant+` unidades`+tableCol2+` $U`+(culteryPrice*customerQuant)+`</td></tr>`;
      }else{
        body+=  tableCol1 +`costo por cubiertos:`+tableCol2+` $U`+culteryPrice+`</td></tr>`;
      }
    }
    if(original.tableOpening!=undefined && original.tableOpening.propina!=null && original.tableOpening.propina>0){
        body+=  tableCol1 +`servicio:`+tableCol2+` $U`+original.tableOpening.propina+`</td></tr>`;
    }
    body+=`<hr color="#C8C1BF" align="left" width="100%" size="2">`+ tableCol1 +` <b>TOTAL:</b>`+ tableCol2 +`<span style="color:#F55330;"><b> $U`+taOrTo.totalToPay+`</b></span></td></tr>`;
    
    var payMethodText;
    if (original.paymentType === CASH) {
      payMethodText = original.paymentType;
    } else if (original.paymentType === CREDIT_CARD) {
      payMethodText = original.payMethod.toUpperCase() + " terminada en " + original.lastFourDigits;  
    }
    
    if (payMethodText) {
      body+=tableCol1 +`Método de pago:`+ tableCol2 +`<span>`+payMethodText+`</span></td></tr>`;
    }

    const mailOptions = {
      from: `${APP_NAME} <noreply@menoo.com.uy>`,
      to: email,
    };
    var footerText = "Éste correo es autogenerado, por favor no responder. Por cualquier consulta, comuníquese a info@menoo.com.uy";
    var line1 = "Por más info, visítanos!";
    var line2 = "Menoo ® 2020";
    var line3 = "Pza Independencia 831 of. 306, +598 2904 4928";
    body += `</table></div></td> </tr><tr> <td align="center" bgcolor=${color} style="padding: 24px;"> <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px;"> <tr> <td align="center" bgcolor=${color} style="padding: 12px 24px; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 14px; line-height: 20px; color: white;"> <p style="margin: 0;">${footerText}</p> </td> </tr> <tr> <td align="center" bgcolor=${color} style="padding: 12px 24px; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 14px; line-height: 20px; color: white;"><p style="margin: 0;">${line1}<br>${line2}<br>${line3}</p></td> </tr> </table> </td> </tr> </table></body>`;
    mailOptions.subject = 'Recibo de tu compra por Menoo';
    mailOptions.html = body;

    return mailTransport.sendMail(mailOptions);
  }
  return null;
});

exports.sendResetPasswordMail = functions.firestore.document('resetPassword/{resetPasswordId}').onCreate(function (event) {  
  // Grab the current value of what was written to the Realtime Database
  const original = event.data.data();
  const email = original.email; // The email of the user.
  const name = original.name;
  const url = original.url;
  var body = "";
  const mailOptions = {
    from: `${APP_NAME} <noreply@menoo.com.uy>`,
    to: email,
  };

  body += `<!DOCTYPE html><html><head><title>mail</title><meta name="cambio contraseña"><meta charset="utf-8"><style>*{margin:0;font-family: Arial, Helvetica, sans-serif;max-width: 850px}h1{color: black;font-style: normal;font-weight: 600;font-size: 36px;line-height: 40px;}p{color: black;font-style: normal;font-weight: normal;font-size: 26px;line-height: 31px;} .containermail a{font-style: normal;font-weight: 600;font-size: 29px;line-height: 35px;/* identical to box height */text-decoration-line: underline;text-align: center;display: block;color: #FF580A;padding: 12px 0;}.logo { margin: 32px 32px 8px; display: inline-block;}.macaquito {text-align: center;}.containermail {background: #FFFFFF;border: 3px solid #000000;box-sizing: border-box;border-radius: 30px;height: 260px;margin: -32px 125px -20px; padding: 30px 40px;}small{color: black;display: block;padding: 12px 0 16px;font-size: 20px;line-height: 24px;}footer{color: white;background-color: black;z-index: -2; position: absolute; width: 850px;padding: 35px 40px 30px;display: flex;justify-content: space-between;}footer a{/*text-align: right;*/font-style: normal;font-weight: 600;font-size: 16px;line-height: 19px;text-decoration: none;display: block;color: white;}svg{padding: 0 16px 0 0;}</style><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body><div class="logo"><img src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/logo.png?alt=media&token=8a992d92-aaf9-495d-944a-e6ce166eef02"></div><div class="macaquito"><img src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/macaquito_mail.png?alt=media&token=75890846-0b9b-484a-979d-e934c8f04e12"></div><div class="containermail"><h1> Hola ${name}! </h1><p> Si solicitaste cambio de contraseña; usa el siguiente link: </p><a href="${url}"> Haz click aquí </a><small> Si no es así ignora este mensaje. </small></div><footer><div class="containerfooter"><div> +598 2 904 4928 </div><div> info@menoo.com.uy </div><div> Plaza Independencia 831 of.306 Montevideo Ururguay </div></div><div class="containerfooter2"><a href="https://www.menoo.com.uy/"> menoo.com.uy </a> <a href="https://www.facebook.com/pg/menoo.uy/posts/"> <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.6562 0H2.34375C1.05151 0 0 1.05151 0 2.34375V13.6562C0 14.9485 1.05151 16 2.34375 16H7.0625V10.3438H5.1875V7.53125H7.0625V5.625C7.0625 4.0741 8.3241 2.8125 9.875 2.8125H12.7188V5.625H9.875V7.53125H12.7188L12.25 10.3438H9.875V16H13.6562C14.9485 16 16 14.9485 16 13.6562V2.34375C16 1.05151 14.9485 0 13.6562 0Z" fill="white"/></svg> menoo.uy </a><a href="https://www.instagram.com/menoo.uy/"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"> <path d="M11.6689 0H4.33105C1.94287 0 0 1.94287 0 4.33105V11.669C0 14.0571 1.94287 16 4.33105 16H11.669C14.0571 16 16 14.0571 16 11.669V4.33105C16 1.94287 14.0571 0 11.6689 0ZM7.99998 12.3749C5.58764 12.3749 3.62512 10.4123 3.62512 7.99998C3.62512 5.58764 5.58764 3.62512 7.99998 3.62512C10.4123 3.62512 12.3749 5.58764 12.3749 7.99998C12.3749 10.4123 10.4123 12.3749 7.99998 12.3749ZM12.4795 4.65685C11.7666 4.65685 11.1867 4.07702 11.1867 3.36413C11.1867 2.65124 11.7666 2.07129 12.4795 2.07129C13.1924 2.07129 13.7723 2.65124 13.7723 3.36413C13.7723 4.07702 13.1924 4.65685 12.4795 4.65685Z" fill="white"/> <path d="M7.99987 4.56299C6.10486 4.56299 4.56299 6.10473 4.56299 7.99987C4.56299 9.89489 6.10486 11.4368 7.99987 11.4368C9.89501 11.4368 11.4368 9.89489 11.4368 7.99987C11.4368 6.10473 9.89501 4.56299 7.99987 4.56299V4.56299Z" fill="white"/> </svg> @menoo.uy </a></div></footer></body></html>`;
  mailOptions.subject = 'Reestablecer tu contraseña';
  mailOptions.html = body;

  return mailTransport.sendMail(mailOptions);

});


exports.logStore = functions.firestore.document('stores/{storeId}').onUpdate(function (event) {
  // Grab the current value of what was written to the Realtime Database
  const newValue = event.data.data();
  // Grab previous value for comparison
  const previousValue = event.data.previous.data();
  // order total value
  let time = new Date();
  console.log(event);
  console.log(event.data);
  var newStoreLogRef = admin.firestore().collection('storeLogs').doc(newValue.id);
  let write = {
    prevStoreValue:previousValue,
    newStoreValue:newValue,
    time:time,
  };
  let updates;
  return new Promise((resolve, reject)=>{
  newStoreLogRef.get().then(function (snapshot) {
    if (snapshot.exists) {
      updates = snapshot.data().updates;
     
    }else{
      updates = [];
    }
    updates.push(write);
    resolve(newStoreLogRef.set({updates: updates}));
  });
});
});

