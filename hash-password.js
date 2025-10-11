// File: hash-password.js
const bcrypt = require('bcryptjs');

// 👇 Cambia esta contraseña por la que quieras usar para el admin.
const plainPassword = 'admin123'; 
const saltRounds = 10;

console.log(`Encriptando la contraseña: "${plainPassword}"...`);

bcrypt.hash(plainPassword, saltRounds, function(err, hash) {
    if (err) {
        console.error("Error al generar el hash:", err);
        return;
    }
    console.log('\n¡Hash generado! Cópialo y pégalo en tu consulta SQL:');
    console.log(hash);
});