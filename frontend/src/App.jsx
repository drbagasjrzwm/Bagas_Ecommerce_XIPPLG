import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API = "http://localhost:3000/api";

function App() {
  // GET DATA PRODUK DARI BACKEND
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState("");
  const [order, setOrder] = useState("");
  const [message, setMessage] = useState("");

  // GET DATA PRODUK DARI BACKEND
  useEffect(() => {
    axios.get(`${API}/products`)
      .then((response) => {
        setProducts(response.data);
      })
      .catch(() => {
        setMessage("Gagal Get Produk");
      });
  }, []);

  // Menambahkan Produk ke Keranjang / Cart
  function addToCartProduct(product) {
    const existing = cart.find(
      (item) => item.id === product.id
    );

    if (existing) {
      setCart(cart.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    setMessage("");
  }

  // Ubah Jumlah Barang
  function updateQuantity(id, amount) {
    setCart(cart
      .map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + amount }
          : item
      )
      .filter((item) => item.quantity > 0)
    );
  }

  // Menghitung Total Belanja
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  // Checkout
  async function checkout() {
    if (!customer.trim()) {
      setMessage("Nama wajib diisi!");
      return;
    }

    if (cart.length === 0) {
      setMessage("Keranjang Belanja Kosong!");
      return;
    }

    try {
      const response = await axios.post(`${API}/orders`, {
        customer,
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity
        }))
      });
      setMessage(response.data.message);
      setCart([]);
      setCustomer("");

      // Update Stok Produk
      const result = await axios.get(`${API}/products`);
      setProducts(result.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Gagal Checkout");
    }
  }

  return (
    <div className="container">
      <header>
        <h1>MyMusify Store</h1>
        <p>Toko Perlengkapan Sekolah</p>
      </header>

      <h2>Daftar Produk</h2>
      <div className="products">
        {products.map((product) => (
          <div className="product-card" key={product.id}>
            <h3>{product.name}</h3>
            <p>Harga: Rp. {product.price.toLocaleString("id-ID")}</p>
            <p>Stok: {product.stock}</p>
            <button onClick={() => addToCartProduct(product)}>Tambah ke Keranjang</button>
          </div>
        ))}
      </div>

      <h2>Keranjang Belanja (Cart)</h2>
      {cart.map((item) => (
        <div className='cart-item' key={item.id}>
          <span>
            {item.name} - Rp
            {(item.price * item.quantity).toLocaleString("id-ID")}
          </span>
          <button onClick={() => updateQuantity(item.id, -1)}>-</button>
          <span>{item.quantity}</span>
          <button onClick={() => updateQuantity(item.id, 1)}>+</button>
        </div>
      ))}

      <h3>Total: Rp.{total.toLocaleString("id-ID")}</h3>

      <h2>Checkout</h2>
      <input
        type="text"
        placeholder='Nama Pelanggan'
        value={customer}
        onChange={(e) => setCustomer(e.target.value)}
      />
      <button onClick={checkout}>Buat Pesanan</button>
      {message && <p>{message}</p>}
    </div>
  );
}

export default App;