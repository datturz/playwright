const fs = require('fs');
const { createCanvas } = require('canvas');

// Create a 100x100 canvas
const canvas = createCanvas(100, 100);
const ctx = canvas.getContext('2d');

// Draw blue background
ctx.fillStyle = '#0066CC';
ctx.fillRect(0, 0, 100, 100);

// Draw white text
ctx.fillStyle = '#FFFFFF';
ctx.font = 'bold 30px Arial';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText('TEST', 50, 50);

// Save as PNG
const buffer = canvas.toBuffer('image/png');
fs.writeFileSync('/Users/staff/Working/Fullstack/mile-v3-playwright-tests/test-files/test-icon.png', buffer);
console.log('Icon created successfully');