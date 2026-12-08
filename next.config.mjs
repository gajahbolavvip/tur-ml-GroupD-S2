/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    // Router Cache di browser: tanpa ini, pindah halaman lewat link bisa menampilkan
    // versi lama selama ~30 detik setelah admin mengubah data.
    staleTimes: { dynamic: 0, static: 0 },
  },
}

export default nextConfig
