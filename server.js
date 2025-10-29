import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import emailjs from "@emailjs/nodejs";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// 🔗 Conexión a MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Conectado a MongoDB Atlas"))
  .catch(err => console.error("❌ Error MongoDB:", err));

// 🧱 Modelo del pedido
const PedidoSchema = new mongoose.Schema({
  nombreCliente: String,
  tipoCliente: String,
  productos: Array,
  total: Number,
  fecha: { type: Date, default: Date.now },
});
const Pedido = mongoose.model("Pedido", PedidoSchema);

// 📨 Ruta para recibir pedidos del frontend
app.post("/api/pedidos", async (req, res) => {
  try {
    const { nombreCliente, tipoCliente, productos, total } = req.body;

    // 1️⃣ Guardar en la base de datos
    const pedido = new Pedido({ nombreCliente, tipoCliente, productos, total });
    await pedido.save();

    // 2️⃣ Enviar correo con EmailJS
    const message = productos
      .map(p => `${p.cantidad}x ${p.nombre} ($${p.precio}) = $${p.subtotal}`)
      .join("\n");

    const emailParams = {
      from_name: "El Faro",
      to_name: tipoCliente === "negocio" ? "Despensa" : "Cliente",
      email: "sairebautista@gmail.com",
      message: `📦 Pedido de ${nombreCliente}\n\n${message}\n\n💰 Total: $${total}`,
    };

    await emailjs.send(
      process.env.EMAILJS_SERVICE_ID,
      process.env.EMAILJS_TEMPLATE_ID,
      emailParams,
      { publicKey: process.env.EMAILJS_PUBLIC_KEY }
    );

    res.status(200).json({ success: true, message: "Pedido guardado y correo enviado" });
  } catch (err) {
    console.error("❌ Error en POST /api/pedidos:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Servidor activo en puerto ${PORT}`));