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

const firestore = require('@google-cloud/firestore');
const client = new firestore.v1.FirestoreAdminClient();
const bucket = 'gs://comemosya.appspot.com';
// Include a Service Account Key to use a Signed URL

const admin = require('firebase-admin');

admin.initializeApp(functions.config().firebase);
const spawn = require('child-process-promise').spawn;
const path = require('path');
const os = require('os');
const fs = require('fs');

const nodemailer = require('nodemailer');
const { database } = require('firebase-admin');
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
const STATUS_SERVED = "servido";
const STATUS_REFUND = "REFUNDED";

const CREDIT_CARD = 'Tarjeta de Crédito';
const CASH = 'Efectivo';
const GEOPAY = 2;

const resizeImages = require('./scripts/resizeImages');
exports.resizeAllExistingImages = resizeImages.resizeAllExistingImages;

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
  .schedule('0 4 * * *')
  .timeZone('America/Montevideo')
  .onRun((context) => {

    const projectId = process.env.GCP_PROJECT || process.env.GCLOUD_PROJECT;
    const databaseName =
      client.databasePath(projectId, '(default)');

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
exports.newSubscriberNotification = functions.firestore.document('pushNotifications/{pushNotificationsId}').onCreate((snap, context) => {
  // Grab the current value of what was written to the Realtime Database
  const data = snap.data();
  const userId = data.userId;
  const title = data.title;
  const content = data.content;
  const payload = {
    notification: {
      title: title,
      body: content,
    }
  }

  const devicesRef = admin.firestore().collection('devices').where('userId', '==', userId);
  return new Promise((resolve, reject) => {
    devicesRef.get()
      .then(snapshot => {
        if (snapshot.empty) {
          reject("tooo mal");
        }
        var tokens = [];
        snapshot.forEach(doc => {
          const token = doc.data().token;
          tokens.push(token)
        });
        resolve(admin.messaging().sendToDevice(tokens, payload));
      })
      .catch(err => {
        reject(err);
      });
  })
});

// listen to booking update

exports.calBooking = functions.firestore.document('bookings/{bookingId}').onUpdate((change, context) => {

  // Push Collections 
  const pushCollection = 'pushNotifications';

  // Define bookings status
  const status = {
    CANCELLED: "cancelada"
  }
  // Define messages push by status 
  const message = {
    CANCELLED: {
      TITLE: 'Reserva en %resto% cancelada',
      BODY: 'Su reserva para el %date% fue cancelada'
    }
  }

  /**
   * Add the notification to the collection
   * @param {*} msg 
   * @param {*} userId 
   * @param {*} book
   */
  var newPush = (msg, userId, book) => {
    admin.firestore().collection(pushCollection).add({
      title: msg.TITLE.replace('%resto%', book.store.name),
      content: msg.BODY.replace('%date%', book.bookingDate),
      userId: userId,
      createAt: Date.now()
    });
  }

  // Grab the current value of what was written to the Realtime Database
  const newValue = change.after.data();
  // Grab previous value for comparison
  const previousValue = change.before.data();
  // send notification if order's status has changed
  if (newValue.bookingState && previousValue.bookingState) {
    if (newValue.bookingState !== previousValue.bookingState && newValue.bookingState == status.CANCELLED) {
      newPush(message.CANCELLED, newValue.userId, newValue);
    }
  }

  return true;

});

exports.calOrder = functions.firestore.document('orders/{orderId}').onCreate((snap, context) => {
  // Grab the current value of what was written to the Realtime Database
  const original = snap.data();
  // Push Collections 
  const pushCollection = 'pushNotifications';
  // Notifications Collections 
  const notyCollection = 'notifications';
  // Order Collections 
  const orderCollection = 'orders';
  // Order Collections 
  const itemsCollection = 'items';
  // Define orders status
  const status = {
    ACCEPTED: "aceptado"
  }
  // Define messages push by status 
  const message = {
    ACCEPTED: {
      TITLE: 'Orden aceptada',
      BODY: 'Tu orden de %s fue aceptada. Esperamos que disfrute su comida!'
    }
  }
  /**
   * Get the first item of the order and check if there is more than one item
   * @param {*} items 
   * @returns 
   */
  var getItems = (items) => items[0].name + (items.length > 1 ? ` y ${items.length - 1} item(s) más` : ``);
  /**
   * Add the notification to the collection
   * @param {*} msg 
   * @param {*} userId 
   * @param {*} items 
   */
  var newPush = (msg, userId, items) => {
    admin.firestore().collection(pushCollection).add({
      title: msg.TITLE,
      content: msg.BODY.replace('%s', getItems(items)),
      userId: userId,
      createAt: Date.now()
    });
  }
  let orderToUpdate = original;
  orderToUpdate.id = context.params.orderId;
  orderToUpdate.createdAt = Date.now();
  // calculate order data
  let total = 0;
  let itemDocRef;
  let soldCount = 0;
  original.items.map(item => {
    total += item.total;
    // update item report
    itemDocRef = admin.firestore().collection(itemsCollection).doc(item.id);
    itemDocRef.get().then(function (snapshot) {
      if (snapshot.exists) {
        soldCount = snapshot.data().soldCount ? snapshot.data().soldCount + item.quantity : item.quantity;
        itemDocRef.update({
          soldCount: soldCount
        });
      }
    });
    if (original.status == status.ACCEPTED) {
      newPush(message.ACCEPTED, original.userId, original.items);
    }
  });
  // send notifications to store
  admin.firestore().collection(notyCollection).doc(original.store.id).collection(orderCollection).add({
    orderId: context.params.orderId
  });
  // write total to firebase
  // should convert total to float
  return snap.ref.set({ total: total.toFixed(2) / 1 }, { merge: true });
});


// listen to order update

exports.calReport = functions.firestore.document('orders/{orderId}').onUpdate((change, context) => {

  // Push Collections 
  const pushCollection = 'pushNotifications';

  // Notifications Collections 
  const notyCollection = 'notifications';

  // Order Collections 
  const orderCollection = 'orders';

  // Define orders status
  const status = {
    CANCELLED: "cancelado",
    REEMBOLSADO: "reembolsado",
    ACCEPTED: "aceptado",
    EARLY: "pronto",
    SERVED: "servido"
  }

  // Define messages push by status 
  const message = {
    CANCELLED: {
      TITLE: 'Su orden fue cancelada',
      BODY: 'Tu orden de %s ha sido cancelada.'
    },
    REEMBOLSADO: {
      TITLE: 'Su orden fue reembolsada',
      BODY: 'Tu orden de %s ha sido reembolsada.'
    },
    ACCEPTED: {
      TITLE: 'Orden aceptada',
      BODY: 'Tu orden de %s fue aceptada. Esperamos que disfrute su comida!'
    },
    EARLY: {
      TITLE: 'Orden lista para retirar',
      BODY: 'Tu orden de %s está pronta!'
    },
    SERVED: {
      TITLE: 'Su orden fue servida',
      BODY: 'Tu orden de %s fue servida. Esperamos que disfrute su comida!'
    }
  }

  /**
   * Get the first item of the order and check if there is more than one item
   * @param {*} items 
   * @returns 
   */
  var getItems = (items) => items[0].name + (items.length > 1 ? ` y ${items.length - 1} item(s) más` : ``);


  /**
   * Add the notification to the collection
   * @param {*} msg 
   * @param {*} userId 
   * @param {*} items 
   */
  var newPush = (msg, userId, items) => {
    admin.firestore().collection(pushCollection).add({
      title: msg.TITLE,
      content: msg.BODY.replace('%s', getItems(items)),
      userId: userId,
      createAt: Date.now()
    });
  }

  // Grab the current value of what was written to the Realtime Database
  const newValue = change.after.data();
  // Grab previous value for comparison
  const previousValue = change.before.data();
  // send notification if order's status has changed
  if (newValue.status !== previousValue.status) {
    if (previousValue.status) {
      admin.firestore().collection(notyCollection).doc(newValue.userId).collection(orderCollection).add({
        orderId: context.params.orderId
      });
    }
    if (newValue.status == status.CANCELLED) {
      newPush(message.CANCELLED, newValue.userId, newValue.items);
    }
    if (newValue.status == status.REEMBOLSADO) {
      newPush(message.REEMBOLSADO, newValue.userId, newValue.items);
    }
    if (newValue.status == status.ACCEPTED) {
      newPush(message.ACCEPTED, newValue.userId, newValue.items);
    }
    if (newValue.status == status.SERVED) {
      newPush(message.SERVED, newValue.userId, newValue.items);
    }
    if (newValue.status == status.EARLY) {
      newPush(message.EARLY, newValue.userId, newValue.items);
    }
  }

  return true;

});

// listen to item created
exports.itemOnCreate = functions.firestore.document('items/{itemId}').onCreate((snap, context) => {
  // Grab the current value of what was written to the Realtime Database
  const original = snap.data();

  return updateItemCount(original.storeId);
});

// listen to item deleted
exports.itemOnDelete = functions.firestore.document('items/{itemId}').onDelete((snap, context) => {
  // Grab the current value of what was written to the Realtime Database
  const original = snap.data();

  return updateItemCount(original.storeId);
});

// listen for item review then update item & store rating
exports.calRate = functions.firestore.document('items/{itemId}/reviews/{reviewId}').onCreate((snap, context) => {
  // Grab the current value of what was written to the Realtime Database
  const original = snap.data();

  var itemDocRef = admin.firestore().collection('items').doc(context.params.itemId);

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
    return storeDocRef.update({ itemCount: itemCount });
  });

}

// listen for new booking created and notify
exports.bookingCreation = functions.firestore.document('bookings/{bookingId}').onCreate((snap, context) => {
  // log record detail

  // set order number
  var bookingSettingDocRef = admin.firestore().collection('settings').doc('booking');

  return admin.firestore().runTransaction(transaction => {
    return transaction.get(bookingSettingDocRef).then(doc => {
      let val = 2018000001;
      if (doc.exists) {
        val = doc.data().bookingNumber + 1;
        transaction.update(bookingSettingDocRef, { bookingNumber: val, printed: true });
      } else {
        bookingSettingDocRef.set({ bookingNumber: val });
      }
      snap.ref.set({ bookingNumber: val }, { merge: true });
    })
  })
  // send notifications to store
  // admin.firestore().collection('notifications').doc(original.store.id).collection('orders').add({
  //   orderId: event.params.orderId
  // });
});

exports.sendNewPendingItemEmail = functions.firestore.document('pendingItems/{pendingItemId}').onCreate((snap) => {
  const original = snap.data();
  const email = "soporte@menoo.com.uy"
  const logo = "https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/Menoo1.png?alt=media&token=f4abbe26-25b2-4bf8-b020-75d7da35ec2c";
  const logoLink = "https://www.menoo.com.uy/"
  const color = "#ff5809";
  const header = `Nuevo item pendiente`;
  const pendingDate = new Date(original.timeStamp);
  const time = `${pendingDate.getDate()}/${pendingDate.getMonth()}/${pendingDate}`
  const detail = `Categoria: ${original.newItem.category}` + `<br>` + `Nombre: ${original.newItem.name}` + `<br>` + `Descripcion: ${original.newItem.description}` + `<br>` + `Tipo: ${original.type}` + `<br>` + `Fecha: ${time}`;
  var body = `<!DOCTYPE html><html><head> <meta charset="utf-8"> <meta http-equiv="x-ua-compatible" content="ie=edge"> <title>Email Pending Item</title> <meta name="viewport" content="width=device-width, initial-scale=1"> <style type="text/css"> body, table, td, a { -ms-text-size-adjust: 100%; /* 1 */ -webkit-text-size-adjust: 100%; /* 2 */ } table, td { mso-table-rspace: 0pt; mso-table-lspace: 0pt; } img { -ms-interpolation-mode: bicubic; } a[x-apple-data-detectors] { font-family: inherit !important; font-size: inherit !important; font-weight: inherit !important; line-height: inherit !important; color: inherit !important; text-decoration: none !important; } div[style*="margin: 16px 0;"] { margin: 0 !important; } body { width: 100% !important; height: 100% !important; padding: 0 !important; margin: 0 !important; } table { border-collapse: collapse !important; } a { color: #1a82e2; } img { height: auto; line-height: 100%; text-decoration: none; border: 0; outline: none; } </style></head><body style="background-color: ${color}"> <div class="preheader" style="display: none; max-width: 0; max-height: 0; overflow: hidden; font-size: 1px; line-height: 1px; color: #fff; opacity: 0;"> </div> <table border="0" cellpadding="0" cellspacing="0" width="100%"> <tr> <td align="center" bgcolor="#D2C7BA"> <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: ${color};"> <tr> <td align="center" valign="top" style="padding: 36px 24px;"><a href=${logoLink}> <img src=${logo} alt="Logo" border="0" width="200" style="display: block; width: 200px; max-width: 200px; min-width: 48px;"></a> </td> </tr> </table> </td> </tr> <tr> <td align="center" bgcolor="#D2C7BA"> <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px;"> <tr> <td align="left" bgcolor="#ffffff" style="padding: 10%;padding-bottom: 0%; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; border-top: 3px solid #d4dadf;"> <h1 style="margin: 0; font-size: 32px; font-weight: 700; letter-spacing: -1px; line-height: 48px;">${header}</h1> </td> </tr> </table> </td> </tr> <tr> <td align="center" bgcolor="#D2C7BA"> <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px;"> <tr> <td align="left" bgcolor="#ffffff" style="padding: 10%;padding-top: 5%; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px;"> <p style="margin: 0;">${detail}</p> </td> </tr> <tr> <td align="left" bgcolor="#ffffff" style="padding: 10%; padding-top:2%; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px;"> <div style=" border: 1px solid #C8C1BF;padding: 3%;"><table border="0" cellpadding="0" cellspacing="0" width="100%">`;
  const mailOptions = {
    from: `${APP_NAME} <noreply@menoo.com.uy>`,
    to: email,
  };
  var footerText = "Éste correo es autogenerado, por favor no responder. Por cualquier consulta, comuníquese a info@menoo.com.uy";
  var line1 = "Por más info, visítanos!";
  var line2 = "Menoo ® 2020";
  var line3 = "Pza Independencia 831 of. 306, +598 2904 4928";
  body += `</table></div></td> </tr><tr> <td align="center" bgcolor=${color} style="padding: 24px;"> <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px;"> <tr> <td align="center" bgcolor=${color} style="padding: 12px 24px; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 14px; line-height: 20px; color: white;"> <p style="margin: 0;">${footerText}</p> </td> </tr> <tr> <td align="center" bgcolor=${color} style="padding: 12px 24px; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 14px; line-height: 20px; color: white;"><p style="margin: 0;">${line1}<br>${line2}<br>${line3}</p></td> </tr> </table> </td> </tr> </table></body>`;
  mailOptions.subject = 'Item de restuarante pendiente';
  mailOptions.html = body;

  return mailTransport.sendMail(mailOptions);
});

exports.sendEmailReceipt = functions.firestore.document('payments/{paymentId}').onCreate((snap, context) => {


  // Grab the current value of what was written to the Realtime Database
  const original = snap.data();

  // Push Collections
  const pushCollection = 'pushNotifications';

  // Define user for creation notifications
  const monitorUser = 'mWYMoVBYu0hprAgr0pyX4LWHDWL2';

  // Define messages push by status 
  const message = {
    NEW: {
      TITLE: 'Nueva orden en %s',
      BODY: 'La orden de %s fue enviada al local.'
    }
  }
  // Define order type
  const paymentType = {
    TAKE: "takeAway",
  }

  /**
   * Get the first item of the order and check if there is more than one item
   * @param {*} items 
   * @returns 
   */
  var getItems = (items) => items[0].name + (items.length > 1 ? ` y ${items.length - 1} item(s) más` : ``);


  /**
   * Add the notification to the collection
   * @param {*} msg 
   * @param {*} userId 
   * @param {*} items 
   * @param {*} store 
   */
  var newPush = (msg, userId, items, store) => {
    admin.firestore().collection(pushCollection).add({
      title: msg.TITLE.replace('%s', store),
      content: msg.BODY.replace('%s', getItems(items)),
      userId: userId,
      createAt: Date.now()
    });
  }

  //check if it's a tableOpening or a TakeAwayOpening
  const taOrTo = original.tableOpening ? original.tableOpening : original.taOpening;
  const totalToPay = original.tableOpening ? taOrTo.totalPaidByClient : original.totalToPay;
  const email = original.user.email; // The email of the user.
  const displayName = original.user.name; // The display name of the user.
  const orders = taOrTo.orders;
  const restaurant = orders[0].store.name;
  const paymentDate = new Date(original.paymentDate);


  // send push 
  if (original.type == paymentType.TAKE) {
    newPush(message.NEW, monitorUser, orders[0].items, restaurant);
  }


  const time = `${paymentDate.getDate()}/${paymentDate.getMonth() + 1}/${paymentDate.getFullYear()}`;
  const logo = "https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/Menoo1.png?alt=media&token=f4abbe26-25b2-4bf8-b020-75d7da35ec2c";
  const logoLink = "https://www.menoo.com.uy/"
  const color = "#ff5809";
  var header = `¡${displayName}, gracias por utilizar Menoo!`;
  var detail = `Aquí está el comprobante generado por la orden en: ${restaurant} el ${time}`;
  var tableCol1 = ` <tr> <td align="left" width="60%" style="padding: 6px 12px;font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px;">`;
  var tableCol12 = ` <tr> <td left="5px" width="60%" style="padding: 6px 12px;font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 14px; line-height: 24px">`;
  var tableCol2 = `</td> <td align="left" width="40%" style="padding: 6px 12px;font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px; text-align: right;">`;
  var tableCol21 = `</td> <td align="left" width="40%" style="padding: 6px 12px;font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px; text-align: right;">`;
  var spanPriceBase = `<span style="line-height: 21px;margin-right: 8px;color: #9B9B9B;text-decoration: line-through;">`;
  var spanPriceO = `<span style="line-height: 21px;float: right;">`;
  var body = `<!DOCTYPE html><html><head> <meta charset="utf-8"> <meta http-equiv="x-ua-compatible" content="ie=edge"> <title>Email Receipt</title> <meta name="viewport" content="width=device-width, initial-scale=1"> <style type="text/css"> body, table, td, a { -ms-text-size-adjust: 100%; /* 1 */ -webkit-text-size-adjust: 100%; /* 2 */ } table, td { mso-table-rspace: 0pt; mso-table-lspace: 0pt; } img { -ms-interpolation-mode: bicubic; } a[x-apple-data-detectors] { font-family: inherit !important; font-size: inherit !important; font-weight: inherit !important; line-height: inherit !important; color: inherit !important; text-decoration: none !important; } div[style*="margin: 16px 0;"] { margin: 0 !important; } body { width: 100% !important; height: 100% !important; padding: 0 !important; margin: 0 !important; } table { border-collapse: collapse !important; } a { color: #1a82e2; } img { height: auto; line-height: 100%; text-decoration: none; border: 0; outline: none; } </style></head><body style="background-color: ${color}"> <div class="preheader" style="display: none; max-width: 0; max-height: 0; overflow: hidden; font-size: 1px; line-height: 1px; color: #fff; opacity: 0;"> </div> <table border="0" cellpadding="0" cellspacing="0" width="100%"> <tr> <td align="center" bgcolor="#D2C7BA"> <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: ${color};"> <tr> <td align="center" valign="top" style="padding: 36px 24px;"><a href=${logoLink}> <img src=${logo} alt="Logo" border="0" width="200" style="display: block; width: 200px; max-width: 200px; min-width: 48px;"></a> </td> </tr> </table> </td> </tr> <tr> <td align="center" bgcolor="#D2C7BA"> <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px;"> <tr> <td align="left" bgcolor="#ffffff" style="padding: 10% 5% 0%; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; border-top: 3px solid #d4dadf;"> <h1 style="margin: 0; font-size: 32px; font-weight: 700; letter-spacing: -1px; line-height: 48px;">${header}</h1> </td> </tr> </table> </td> </tr> <tr> <td align="center" bgcolor="#D2C7BA"> <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px;"> <tr> <td align="left" bgcolor="#ffffff" style="padding: 5% 10% 10%; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px;"> <p style="margin: 0;">${detail}</p> </td> </tr> <tr> <td align="left" bgcolor="#ffffff" style="padding: 2% 5% 10%; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px;"> <div style=" border: 1px solid #C8C1BF;padding: 3%;"> <h3>TOTAL</h3> <table border="0" cellpadding="0" cellspacing="0" width="100%">`;
  var flag = false;
  var item;
  var itemPrice = 0;
  var variations = "";

  body += `<tr> <td align="left" width="75%" style="padding: 6px 12px;font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 46px ; line-height: 24px;"><strong>$${totalToPay.toFixed(2)}</strong><br><br></td> </tr>`;

  body += `</table></div></td><tr><td align="left" bgcolor="#ffffff" style="padding: 2% 5% 10%;padding-top:2%; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px;"><div style=" border: 1px solid #C8C1BF;padding: 4%;"><h3>DETALLE</h3><table border="0" cellpadding="0" cellspacing="0" width="100%">`;

  for (var i = 0; i < orders.length; i++) {

    if (orders[i].status == STATUS_SERVED || original.taOpening != undefined) {
      flag = true;
      for (var j = 0; j < orders[i].items.length; j++) {
        item = orders[i].items[j];
        itemPrice = item.subTotal;
        //check the variations of the order.item, if there is any, set the html string to var to add to body later (to keep hierarchy in the table).
        //this is done first because I need to discount the price from the subtotal, since its already added beforehand and I need the original number.
        if (orders[i].items[j].options != null) {
          for (var h = 0; h < item.options.length; h++) {

            if (item.options[h].price > 0) {
              variations += tableCol12 + getQuantityOption(item.options[h]) + item.options[h].name + tableCol21  + getDiscountOption(item.options[h]) + ` $` + (item.options[h].price * item.quantity).toFixed(2) + `</td></tr>`;
            } else {
              variations += tableCol12 + getQuantityOption(item.options[h]) + item.options[h].name + tableCol2 + `</td></tr>`;
            }

          }
        } else {
          variations = "";
        }
        //adds the rows to body, now with the price updated!
        body += tableCol1 + item.quantity + `x ` + item.name + tableCol2 + getDiscountItem(item) + `${spanPriceO} $` + recalculateTotal(item).toFixed(2) + `<span/></td></tr>`;
        body += variations;
      }
    }
  }
  const extras = taOrTo.extras;
  var extrasString = "";
  if (extras != null) {
    for (var i = 0; i < extras.length; i++) {
      if (extras[i].price > 0) {
        extrasString += tableCol1 + extras[i].name + tableCol2 + ` $` + extras[i].price.toFixed(2) + `</td></tr>`;
      }
    }
  }
  if (extrasString != "") {
    body += tableCol1 + `<b>Extras:</b></td></tr>` + extrasString;
  }

  if (flag) {
    const coupon = getDiscount(taOrTo, original);
    if (coupon) {
      body += tableCol1 + `Cupón ` + coupon.code + `: ` + tableCol2 + ` -$` + (coupon.amount.toFixed(2)) + `</td></tr>`;
    }

    var customerQuant;
    customerQuant = taOrTo.culteryPriceAmount;

    if (customerQuant && customerQuant > 0) {
      body += tableCol1 + `Costo por cubiertos ` + customerQuant + ` unidades: ` + tableCol2 + ` $` + (taOrTo.cutleryPriceTotal.toFixed(2)) + `</td></tr>`;
    }

    if (taOrTo.artisticCutleryNumber && taOrTo.artisticCutleryNumber > 0) {
      body += tableCol1 + `Costo por cubierto artístico ` + taOrTo.artisticCutleryNumber + ` unidades: ` + tableCol2 + ` $` + (taOrTo.artisticCutleryTotal.toFixed(2)) + `</td></tr>`;
    }

    if (original.tableOpening != undefined && original.tableOpening.propina != null && original.tableOpening.propina > 0) {
      body += tableCol1 + `Propina:` + tableCol2 + ` $` + original.tableOpening.propina.toFixed(2) + `</td></tr>`;
    }

    if (original.surcharge && original.surcharge > 0) {
      body += tableCol1 + `Adicional por servicio: ${tableCol2}$${original.surcharge.toFixed(2)}</td></tr>`;
    }

    if (original.discounts && original.discounts.length > 0) {
      for (let i = 0; i < original.discounts.length; i++) {
        const discount = original.discounts[i];
        body += tableCol1 + `${discount.name}: ${tableCol21}-$${discount.amount.toFixed(2)}</td></tr>`;
      }
    }

    body += `<hr color="#C8C1BF" align="left" width="100%" size="2">`;

    body += tableCol1 + `<b>TOTAL:</b>` + tableCol21 + `<span style="color:#F55330; float: right"><b> $${totalToPay.toFixed(2)}</b></span></td></tr>`;

    var payMethodText;
    if (original.paymentType === CASH) {
      payMethodText = original.paymentType;
    } else if (original.paymentType === CREDIT_CARD) {
      payMethodText = 'Pago Online';
    }

    if (payMethodText) {
      body += tableCol1 + `Método de pago:` + tableCol21 + `<span>` + payMethodText + `</span></td></tr>`;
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
    mailOptions.subject = 'Comprobante de compra por Menoo';
    mailOptions.html = body;

    return mailTransport.sendMail(mailOptions);
  }
  return null;

  /**
   * Get order discounts
   * @param {*} tOpening 
   * @param {*} payment 
   * @returns 
   */
  function getDiscount(tOpening, payment) {
    if (tOpening.offerCupon && tOpening.discountAmmount) {
      return {
        code: tOpening.offerCupon.code,
        amount: tOpening.discountAmmount || tOpening.offerCupon.discountNumber
      }
    } else if (tOpening.payingForAll && payment.tableOpeningFamily && payment.tableOpeningFamily.offerCupon) {
      return {
        code: payment.tableOpeningFamily.offerCupon.code,
        amount: payment.tableOpeningFamily.discountAmmount || payment.tableOpeningFamily.offerCupon.discountNumber
      }
    }
    return null;
  }
  /**
   * Calculate the total of the product without the options
   * @param {*} item 
   * @returns 
   */
  function recalculateTotal(item) {
    var extraAmount = 0;
    if (!item.options) {
      return item.total;
    } else {
      if (item.options.length > 0) {
        item.options.map(extra => extraAmount += extra.price * item.quantity);
      }
    }
    return item.total - extraAmount;
  }
  /**
   * Format the quantity in optional
   * @param {*} option 
   * @returns 
   */
  function getQuantityOption(option) {
    if (option.qty <= 1) {
      return 'Opción ';
    }
    return option.qty + 'x ';
  }
  /**
   * Get the base price without discount
   * @param {*} item 
   * @returns 
   */
  function getDiscountItem(item) {
    if (item.itemIsTA && (item.priceTA * item.quantity) != recalculateTotal(item)) {
      return `${spanPriceBase} ${item.priceTA.toFixed(2)} </span>`;
    }
    if (!item.itemIsTA && (item.price * item.quantity) != recalculateTotal(item)) {
      return `${spanPriceBase} ${item.price.toFixed(2)} </span>`;
    }
    return '';
  }

   /**
   * Get the base price without discount
   * @param {*} option
   * @returns 
   */
    function getDiscountOption(option) {
      if (option.priceWithoutDiscount && option.priceWithoutDiscount != option.price) {
        return `${spanPriceBase} ${option.priceWithoutDiscount.toFixed(2)} </span>`;
      }
      return '';
    }
});

exports.sendResetPasswordMail = functions.firestore.document('resetPassword/{resetPasswordId}').onCreate((snap, context) => {
  // Grab the current value of what was written to the Realtime Database
  const original = snap.data();

  const email = original.email; // The email of the user.
  const name = original.name;
  const url = original.url;

  const mailOptions = {
    from: `${APP_NAME} <noreply@menoo.com.uy>`,
    to: email,
  };

  let body = `<!DOCTYPE html><html><head><title>Menoo - Cambio de contraseña</title><meta name="cambio contraseña"><meta charset="utf-8"><style>html, body{width: 100%; padding: 0; margin: 0;}*{margin:0;font-family: Arial, Helvetica, sans-serif;}h1{color: black;font-style: normal;font-weight: 600;font-size: 36px;line-height: 40px;}p{color: black;font-style: normal;font-weight: normal;font-size: 26px;line-height: 31px;}.containermail a{font-style: normal;font-weight: 600;font-size: 29px;line-height: 35px;text-decoration-line: underline;text-align: center;display: block;color: #FF580A;padding: 12px 0;}.logo{margin: 32px 32px 8px; display: inline-block;}.logo img{width: 200px;height: 59px;}.macaquito{text-align: center;}.macaquito img{height: 300px;width: 287px;}.containermail{background: #FFFFFF;border: 3px solid #000000;box-sizing: border-box;border-radius: 30px;margin: -32px 13% -20px; padding: 30px 40px;}small{color: black;display: block;padding-top: 12px;font-size: 20px;line-height: 24px;}footer{color: white;background-color: black;z-index: -2; position: absolute; width: 100%;justify-content: space-between;font-size: 16px;}footer a{font-style: normal;font-weight: 600;line-height: 19px;text-decoration: none;display: block;color: white !important;}footer .footer-col{padding: 35px 5% 30px;}footer .social-network-logo{height: 16px;width: 16px;}svg{padding: 0 2px 0 0;}.desktop-footer{display: flex;}.mobile-footer{display: none;}@media (max-width: 600px){.desktop-footer{display: none;}.mobile-footer{display: block;}footer{display: block;padding-top: 35px;}footer .footer-col{padding: 0 7% 30px;}}</style><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta http-equiv="Content-Type" content="text/html charset=UTF-8"/><meta name="supported-color-schemes" content="light"></head><body><div class="logo"><img src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/menoo%20horizontal-09.png?alt=media&token=fc0e0414-965d-4036-beb3-f843c707b52c"></div><div class="macaquito"><img src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/FAQ_macaquito_300.png?alt=media&token=840a70bc-d352-49fc-b711-fc2bf3d145d6"></div><div class="containermail"><h1> ¡Hola ${name}! </h1><p> Si solicitaste cambio de contraseña; usa el siguiente link: </p><a href="${url}"> Haz click aquí </a><small> Si no es así ignora este mensaje. </small></div><footer class="desktop-footer"><div class="footer-col right-col"><div> +598 2 904 4928 </div><div> info@menoo.com.uy </div><div> Plaza Independencia 831 of.306 Montevideo Uruguay </div></div><div class="footer-col left-col"><a href="https://www.menoo.com.uy/"> menoo.com.uy </a><a href="https://www.facebook.com/pg/menoo.uy/posts/"><img class="social-network-logo" src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/facebook%201.png?alt=media&token=3ca75e64-8456-47b5-9ce0-c7af0b20c983"/> menoo.uy</a><a href="https://www.instagram.com/menoo.uy/"><img class="social-network-logo" src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/instagram%201.png?alt=media&token=5106db92-6617-4108-b08b-334a9506b4c9"/> @menoo.uy</a></div></footer><footer class="mobile-footer"><div class="footer-col right-col"><div> +598 2 904 4928 </div><div> info@menoo.com.uy </div><div> Plaza Independencia 831 of.306 Montevideo Ururguay </div></div><div class="footer-col left-col"><a href="https://www.menoo.com.uy/"> menoo.com.uy </a><a href="https://www.facebook.com/pg/menoo.uy/posts/"><img class="social-network-logo" src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/facebook%201.png?alt=media&token=3ca75e64-8456-47b5-9ce0-c7af0b20c983"/> menoo.uy</a><a href="https://www.instagram.com/menoo.uy/"><img class="social-network-logo" src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/instagram%201.png?alt=media&token=5106db92-6617-4108-b08b-334a9506b4c9"/> @menoo.uy</a></div></footer></body></html>`;
  mailOptions.subject = 'Reestablecer tu contraseña';
  mailOptions.html = body;

  return mailTransport.sendMail(mailOptions);

});

// listen to payment update
exports.sendRefundMail = functions.firestore.document('payments/{paymentsId}').onUpdate((change, context) => {
  // Grab the current value of what was written to the Realtime Database
  const newValue = change.after.data();
  // Grab previous value for comparison
  const previousValue = change.before.data();

  // send notification if order's status has changed to refunded
  const totalToPay = newValue.tableOpening ? Number(newValue.tableOpening.totalPaidByClient) : Number(newValue.totalToPay);
  if (newValue.status !== previousValue.status && newValue.status == STATUS_REFUND && totalToPay > 0) {
    const email = newValue.user.email;
    const name = (newValue && newValue.user) ? newValue.user.name : "";
    const paymentDate = new Date(newValue.paymentDate);
    const date = `${paymentDate.getDate()}/${paymentDate.getMonth() + 1}/${paymentDate.getFullYear()}`;

    let store = "";
    if (newValue.taOpening && newValue.taOpening.orders) {
      store = newValue.taOpening.orders[0].store.name;
    } else if (newValue.tableOpening && newValue.tableOpening.orders) {
      store = newValue.tableOpening.orders[0].store.name;
    }

    let mailOptions = {
      from: `${APP_NAME} <noreply@menoo.com.uy>`,
      to: email,
    };
    mailOptions.subject = 'Devolución de pago';
    mailOptions.html = `<!DOCTYPE html><html><head><title>Menoo - Devolución</title><meta name="devolucion"><meta charset="utf-8"><style>html, body{width: 100%; padding: 0; margin: 0;}*{margin:0;font-family: Arial, Helvetica, sans-serif;}h1{color: black;font-style: normal;font-weight: 600;font-size: 36px;line-height: 40px;}p{color: black;font-style: normal;font-weight: normal;font-size: 26px;line-height: 31px;}.containermail a{font-style: normal;font-weight: 600;font-size: 29px;line-height: 35px;text-decoration-line: underline;text-align: center;display: block;color: #FF580A;padding: 12px 0;}.logo{margin: 32px 32px 8px; display: inline-block;}.logo img{width: 200px;height: 59px;}.macaquito{text-align: center;}.macaquito img{height: 300px;width: 287px;}.containermail{background: #FFFFFF;border: 3px solid #000000;box-sizing: border-box;border-radius: 30px;margin: -32px 13% -20px; padding: 30px 40px;}small{color: black;display: block;padding-top: 12px;font-size: 20px;line-height: 24px;}footer{color: white;background-color: black;z-index: -2; position: absolute; width: 100%;justify-content: space-between;font-size: 16px;}footer a{font-style: normal;font-weight: 600;line-height: 19px;text-decoration: none;display: block;color: white !important;}footer .footer-col{padding: 35px 5% 30px;}footer .social-network-logo{height: 16px;width: 16px;}svg{padding: 0 2px 0 0;}.desktop-footer{display: flex;}.mobile-footer{display: none;}@media (max-width: 600px){.desktop-footer{display: none;}.mobile-footer{display: block;}footer{display: block;padding-top: 35px;}footer .footer-col{padding: 0 7% 30px;}}</style><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta http-equiv="Content-Type" content="text/html charset=UTF-8"/><meta name="supported-color-schemes" content="light"></head><body><div class="logo"><img src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/menoo%20horizontal-09.png?alt=media&token=fc0e0414-965d-4036-beb3-f843c707b52c"></div><div class="macaquito"><img src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/FAQ_macaquito_300.png?alt=media&token=840a70bc-d352-49fc-b711-fc2bf3d145d6"></div><div class="containermail"><h1> ¡Hola ${name}! </h1><br><p>Tu devolución está en camino.</p><br><p>Devolución del pago realizado en ${store}</p><br><p>Fecha: ${date}</p><br><p>Monto: $${totalToPay}</p></div><footer class="desktop-footer"><div class="footer-col right-col"><div> +598 2 904 4928 </div><div> info@menoo.com.uy </div><div> Plaza Independencia 831 of.306 Montevideo Uruguay </div></div><div class="footer-col left-col"><a href="https://www.menoo.com.uy/"> menoo.com.uy </a><a href="https://www.facebook.com/pg/menoo.uy/posts/"><img class="social-network-logo" src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/facebook%201.png?alt=media&token=3ca75e64-8456-47b5-9ce0-c7af0b20c983"/> menoo.uy</a><a href="https://www.instagram.com/menoo.uy/"><img class="social-network-logo" src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/instagram%201.png?alt=media&token=5106db92-6617-4108-b08b-334a9506b4c9"/> @menoo.uy</a></div></footer><footer class="mobile-footer"><div class="footer-col right-col"><div> +598 2 904 4928 </div><div> info@menoo.com.uy </div><div> Plaza Independencia 831 of.306 Montevideo Ururguay </div></div><div class="footer-col left-col"><a href="https://www.menoo.com.uy/"> menoo.com.uy </a><a href="https://www.facebook.com/pg/menoo.uy/posts/"><img class="social-network-logo" src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/facebook%201.png?alt=media&token=3ca75e64-8456-47b5-9ce0-c7af0b20c983"/> menoo.uy</a><a href="https://www.instagram.com/menoo.uy/"><img class="social-network-logo" src="https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/instagram%201.png?alt=media&token=5106db92-6617-4108-b08b-334a9506b4c9"/> @menoo.uy</a></div></footer></body></html>`;

    return mailTransport.sendMail(mailOptions);
  }
});

//insert formatted date (formattedDate)
exports.calculateAccuracy = functions.firestore.document('payments/{paymentsId}').onUpdate((snap, context) => {

  const original = snap.data();

  //check if it's a tableOpening or a TakeAwayOpening
  const paymentDate = new Date(original.paymentDate);
  const time = `${paymentDate.getDate()}/${paymentDate.getMonth() + 1}/${paymentDate.getFullYear()}`;

  const newValue = snap.after.data();
  const previousValue = snap.before.data();

  if ((newValue.attempts !== previousValue.attempts) || (newValue.successes !== previousValue.successes)) {
    return snap.after.ref.update({
      formattedDate: time
    });

  } else {
    return null;
  }

});