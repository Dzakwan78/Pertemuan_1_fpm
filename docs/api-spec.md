# API Spec: Role & Permission (RBAC)

Spesifikasi endpoint untuk fitur manajemen **Roles**, **Permissions**, penetapan role ke user, dan penetapan permission ke role.

- **Base URL:** `http://localhost:3000`
- **Format data:** JSON (`Content-Type: application/json`)
- **Identifier:** semua `id` berupa **UUID** (contoh: `92526877-a2ce-4ed4-94d7-aa6d0dff510f`), bukan angka.
- **Hapus data:** menggunakan *soft delete* (data tidak dihapus permanen, kolom `deletedAt` terisi).

## Daftar Endpoint

| No | Method | Endpoint | Fungsi |
|----|--------|----------|--------|
| 1 | POST | `/role` | Membuat role |
| 2 | GET | `/role` | Menampilkan semua role |
| 3 | GET | `/role/:id` | Menampilkan satu role |
| 4 | PATCH | `/role/:id` | Mengubah role |
| 5 | DELETE | `/role/:id` | Menghapus role |
| 6 | POST | `/permission` | Membuat permission |
| 7 | GET | `/permission` | Menampilkan semua permission |
| 8 | GET | `/permission/:id` | Menampilkan satu permission |
| 9 | PATCH | `/permission/:id` | Mengubah permission |
| 10 | DELETE | `/permission/:id` | Menghapus permission |
| 11 | POST | `/user/:id/assign-role` | Menetapkan role kepada user |
| 12 | POST | `/role/:id/assign-permission` | Menetapkan permission kepada role |

## Format Respons

### Respons sukses

Semua respons sukses dibungkus dalam format berikut (`data` berisi hasil dari endpoint):

```json
{
  "success": true,
  "message": "Data berhasil diambil",
  "statusCode": 200,
  "data": { }
}
```

### Respons error

```json
{
  "message": "Role tidak ditemukan",
  "error": "Not Found",
  "statusCode": 404
}
```

Untuk error validasi, `message` berupa daftar pesan:

```json
{
  "message": [
    "Nama role harus diisi"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

### Kode status

| Kode | Arti |
|------|------|
| 200 | Berhasil (GET, PATCH, DELETE) |
| 201 | Berhasil membuat data (POST) |
| 400 | Data yang dikirim tidak valid (validasi gagal, atau `id` bukan UUID) |
| 404 | Data tidak ditemukan |
| 409 | Data sudah ada (nama kembar, atau relasi sudah ditetapkan) |

---

## 1. Roles

### Objek Role

| Field | Tipe | Keterangan |
|-------|------|------------|
| `id` | string (UUID) | Dibuat otomatis |
| `name` | string (maks. 65) | Nama role, harus unik |
| `description` | string, nullable | Deskripsi role |
| `createdAt` | datetime | Waktu dibuat |
| `updatedAt` | datetime | Waktu terakhir diubah |
| `deletedAt` | datetime, nullable | Terisi jika role dihapus |

### 1.1 Membuat role

`POST /role`

**Request body**

| Field | Tipe | Wajib | Keterangan |
|-------|------|-------|------------|
| `name` | string (maks. 65) | Ya | Nama role |
| `description` | string | Tidak | Deskripsi role |

```json
{
  "name": "admin",
  "description": "Administrator"
}
```

**Respons 201**

```json
{
  "success": true,
  "message": "Data berhasil diambil",
  "statusCode": 201,
  "data": {
    "id": "92526877-a2ce-4ed4-94d7-aa6d0dff510f",
    "name": "admin",
    "description": "Administrator",
    "createdAt": "2026-12-06T17:33:27.262Z",
    "updatedAt": "2026-12-06T17:33:27.262Z",
    "deletedAt": null
  }
}
```

**Error:** `400` (validasi gagal), `409` (nama role sudah digunakan).

### 1.2 Menampilkan semua role

`GET /role`

**Respons 200:** `data` berisi array objek role.

### 1.3 Menampilkan satu role

`GET /role/:id`

| Parameter | Tipe | Keterangan |
|-----------|------|------------|
| `id` | UUID | Id role |

**Respons 200:** `data` berisi satu objek role.

**Error:** `400` (id bukan UUID), `404` (role tidak ditemukan).

### 1.4 Mengubah role

`PATCH /role/:id`

**Request body:** semua field opsional (`name`, `description`), kirim hanya yang ingin diubah.

```json
{
  "description": "Super Admin"
}
```

**Respons 200:** `data` berisi objek role setelah diubah.

**Error:** `400`, `404`, `409` (nama baru sudah digunakan role lain).

### 1.5 Menghapus role

`DELETE /role/:id`

**Respons 200**

```json
{
  "success": true,
  "message": "Data berhasil diambil",
  "statusCode": 200,
  "data": {
    "message": "Role \"admin\" berhasil dihapus"
  }
}
```

**Error:** `400`, `404`.

---

## 2. Permissions

### Objek Permission

| Field | Tipe | Keterangan |
|-------|------|------------|
| `id` | string (UUID) | Dibuat otomatis |
| `name` | string (maks. 65) | Nama permission, harus unik |
| `description` | string, nullable | Deskripsi permission |
| `createdAt` | datetime | Waktu dibuat |
| `updatedAt` | datetime | Waktu terakhir diubah |
| `deletedAt` | datetime, nullable | Terisi jika permission dihapus |

### 2.1 Membuat permission

`POST /permission`

**Request body**

| Field | Tipe | Wajib | Keterangan |
|-------|------|-------|------------|
| `name` | string (maks. 65) | Ya | Nama permission |
| `description` | string | Tidak | Deskripsi permission |

```json
{
  "name": "user.create",
  "description": "Boleh membuat user"
}
```

**Respons 201:** `data` berisi objek permission yang dibuat.

**Error:** `400`, `409` (nama permission sudah digunakan).

### 2.2 Menampilkan semua permission

`GET /permission`

**Respons 200:** `data` berisi array objek permission.

### 2.3 Menampilkan satu permission

`GET /permission/:id`

**Respons 200:** `data` berisi satu objek permission.

**Error:** `400` (id bukan UUID), `404` (permission tidak ditemukan).

### 2.4 Mengubah permission

`PATCH /permission/:id`

**Request body:** semua field opsional (`name`, `description`).

```json
{
  "description": "Boleh membuat dan mengubah user"
}
```

**Respons 200:** `data` berisi objek permission setelah diubah.

**Error:** `400`, `404`, `409`.

### 2.5 Menghapus permission

`DELETE /permission/:id`

**Respons 200**

```json
{
  "success": true,
  "message": "Data berhasil diambil",
  "statusCode": 200,
  "data": {
    "message": "Permission \"user.create\" berhasil dihapus"
  }
}
```

**Error:** `400`, `404`.

---

## 3. Menetapkan Role kepada User

`POST /user/:id/assign-role`

| Parameter | Tipe | Keterangan |
|-----------|------|------------|
| `id` | UUID | Id user |

**Request body**

| Field | Tipe | Wajib | Keterangan |
|-------|------|-------|------------|
| `role` | string (UUID) | Ya | Id role yang akan ditetapkan |

```json
{
  "role": "92526877-a2ce-4ed4-94d7-aa6d0dff510f"
}
```

**Respons 201**

```json
{
  "success": true,
  "message": "Data berhasil diambil",
  "statusCode": 201,
  "data": {
    "message": "Role \"admin\" berhasil ditetapkan kepada user \"budi\""
  }
}
```

**Error**

| Kode | Penyebab |
|------|----------|
| 400 | `id` user atau `role` bukan UUID yang valid |
| 404 | User tidak ditemukan, atau role tidak ditemukan |
| 409 | User sudah memiliki role tersebut |

Data tersimpan di tabel `user_roles` (`user_id`, `role_id`).

---

## 4. Menetapkan Permission kepada Role

`POST /role/:id/assign-permission`

| Parameter | Tipe | Keterangan |
|-----------|------|------------|
| `id` | UUID | Id role |

**Request body**

| Field | Tipe | Wajib | Keterangan |
|-------|------|-------|------------|
| `permission` | string (UUID) | Ya | Id permission yang akan ditetapkan |

```json
{
  "permission": "<id permission>"
}
```

**Respons 201**

```json
{
  "success": true,
  "message": "Data berhasil diambil",
  "statusCode": 201,
  "data": {
    "message": "Permission \"user.create\" berhasil ditetapkan kepada role \"admin\""
  }
}
```

**Error**

| Kode | Penyebab |
|------|----------|
| 400 | `id` role atau `permission` bukan UUID yang valid |
| 404 | Role tidak ditemukan, atau permission tidak ditemukan |
| 409 | Role sudah memiliki permission tersebut |

Data tersimpan di tabel `role_permissions` (`role_id`, `permission_id`).

---

## Catatan

- Pada ketentuan tugas, contoh nilai berupa angka (`role = 1`, `permission = 1`). Pada implementasi ini id memakai **UUID**, sehingga nilai `role` dan `permission` berupa UUID dari data yang sudah dibuat.
- Penamaan route memakai bentuk tunggal (`/role`, `/permission`, `/user`) sesuai ketentuan tugas.