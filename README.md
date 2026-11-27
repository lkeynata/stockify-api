# Stockify – Inventory Management API

Stockify adalah aplikasi backend berbasis REST API untuk mengelola inventaris barang. API ini dibuat menggunakan Node.js, Express.js, dan MongoDB Atlas. Aplikasi mendukung operasi CRUD, pencarian, filter kategori, pengurutan, pagination, dan ringkasan statistik inventaris.

## Teknologi

- Node.js (ES Modules)
- Express.js – HTTP server dan routing
- MongoDB Atlas – database cloud
- Mongoose – ODM untuk MongoDB
- dotenv – konfigurasi environment variable
- Postman – pengujian API
- Git dan GitHub – version control

## Persyaratan

- Node.js versi 18 atau lebih baru
- NPM
- Akun MongoDB Atlas
- Postman (untuk pengujian)

## Instalasi

1. Clone repository:

   ```bash
   git clone <URL_REPOSITORY>
   cd stockify-api
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Buat database MongoDB Atlas:
   - Buat cluster di MongoDB Atlas.
   - Buat Database User dengan username dan password.
   - Tambahkan IP address perangkat pada Network Access.
   - Pilih Connect > Drivers dan salin connection string.

4. Buat file `.env` di root project dengan isi:

   ```env
   PORT=3000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/stockify?retryWrites=true&w=majority
   ```

   Ganti placeholder dengan connection string milik sendiri. Jangan mengunggah file `.env` ke GitHub.

5. Jalankan server dalam mode development:

   ```bash
   npm run dev
   ```

   Atau mode biasa:

   ```bash
   npm start
   ```

6. Server berjalan di `http://localhost:3000`.

## Endpoint API

Base URL: `http://localhost:3000`

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/` | Informasi API |
| GET | `/api/health` | Memeriksa status server |
| POST | `/api/products` | Menambahkan produk |
| GET | `/api/products` | Menampilkan daftar produk |
| GET | `/api/products/:id` | Menampilkan detail produk |
| PUT | `/api/products/:id` | Memperbarui produk |
| DELETE | `/api/products/:id` | Menghapus produk |
| GET | `/api/products/stats/summary` | Menampilkan statistik inventaris |

### Contoh request POST /api/products

Header: `Content-Type: application/json`

```json
{
  "name": "Kopi Arabika",
  "category": "Minuman",
  "price": 25000,
  "stock": 50,
  "description": "Kopi arabika premium"
}
```

### Query Parameter pada GET /api/products

| Parameter | Contoh | Fungsi |
|---|---|---|
| `search` | `?search=kopi` | Mencari nama produk |
| `category` | `?category=Minuman` | Filter kategori |
| `minPrice` | `?minPrice=10000` | Harga minimum |
| `maxPrice` | `?maxPrice=50000` | Harga maksimum |
| `sort` | `?sort=price_asc` | Mengurutkan data |
| `page` | `?page=1` | Nomor halaman |
| `limit` | `?limit=10` | Jumlah data per halaman |

Nilai `sort` yang tersedia: `newest`, `oldest`, `price_asc`, `price_desc`, `name_asc`, `name_desc`.

Contoh gabungan:

```http
GET /api/products?category=Minuman&minPrice=10000&maxPrice=50000&sort=price_asc&page=1&limit=10
```

## Struktur Project

```text
stockify-api/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── models/
│   │   └── Product.js
│   ├── controllers/
│   │   └── productController.js
│   ├── routes/
│   │   └── productRoutes.js
│   └── app.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## HTTP Status Code

- `200 OK`: Request berhasil.
- `201 Created`: Data berhasil dibuat.
- `400 Bad Request`: Input atau parameter tidak valid.
- `404 Not Found`: Data atau endpoint tidak ditemukan.
- `500 Internal Server Error`: Terjadi kesalahan pada server.

## Pengujian Postman

Gunakan base URL `http://localhost:3000`. Pengujian dapat dilakukan untuk:
1. Memeriksa server melalui `GET /api/health`.
2. Menambahkan produk melalui `POST /api/products`.
3. Melihat daftar produk melalui `GET /api/products`.
4. Menguji pencarian dan filter menggunakan query parameter.
5. Mengambil detail produk menggunakan ID dari response.
6. Memperbarui produk menggunakan `PUT /api/products/:id`.
7. Menghapus produk menggunakan `DELETE /api/products/:id`.
8. Memeriksa statistik melalui `GET /api/products/stats/summary`.

## Catatan

- Data produk disimpan di MongoDB, bukan array statis.
- Setiap produk memiliki `_id` yang dibuat otomatis oleh MongoDB.
- File `.env` berisi kredensial database dan tidak boleh diunggah ke repository publik.
- Pastikan Network Access MongoDB Atlas mengizinkan IP perangkat yang digunakan.
