const jwt = require('jsonwebtoken');
require('dotenv').config();

const token = jwt.sign({ id: 1, email: "admin@greenvivero.com", rol: "admin" }, process.env.JWT_SECRET || 'secret');

const axios = require('axios');

async function test() {
  try {
    const res = await axios.get('http://localhost:5000/api/usuarios', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("SUCCESS:", res.data.length, "users");
  } catch(e) {
    console.error("FAIL:", e.response ? e.response.status : e.message, e.response?.data);
  }
}
test();
