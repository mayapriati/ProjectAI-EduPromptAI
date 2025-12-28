import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Create categories
  const categories = [
    {
      name: 'Rencana Pembelajaran (RPP)',
      slug: 'rencana-pembelajaran-rpp',
      description: 'Template untuk membuat Rencana Pelaksanaan Pembelajaran',
      icon: '📋',
      sortOrder: 1,
    },
    {
      name: 'Materi Pembelajaran',
      slug: 'materi-pembelajaran',
      description: 'Template untuk menjelaskan konsep dan materi pembelajaran',
      icon: '📚',
      sortOrder: 2,
    },
    {
      name: 'Penilaian',
      slug: 'penilaian',
      description: 'Template untuk membuat soal dan rubrik penilaian',
      icon: '📊',
      sortOrder: 3,
    },
    {
      name: 'Asesmen',
      slug: 'asesmen',
      description: 'Template untuk berbagai jenis asesmen pembelajaran',
      icon: '✅',
      sortOrder: 4,
    },
    {
      name: 'Diferensiasi',
      slug: 'diferensiasi',
      description: 'Template untuk pembelajaran berdiferensiasi',
      icon: '🎯',
      sortOrder: 5,
    },
    {
      name: 'Feedback & Refleksi',
      slug: 'feedback-refleksi',
      description: 'Template untuk memberikan feedback dan refleksi',
      icon: '💭',
      sortOrder: 6,
    },
    {
      name: 'Engagement',
      slug: 'engagement',
      description: 'Template untuk meningkatkan engagement siswa',
      icon: '🎮',
      sortOrder: 7,
    },
    {
      name: 'Administrative',
      slug: 'administrative',
      description: 'Template untuk keperluan administrasi',
      icon: '📝',
      sortOrder: 8,
    },
  ]

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    })
  }

  // Create sample templates
  const rppCategory = await prisma.category.findUnique({
    where: { slug: 'rencana-pembelajaran-rpp' },
  })

  const materiCategory = await prisma.category.findUnique({
    where: { slug: 'materi-pembelajaran' },
  })

  if (rppCategory) {
    await prisma.promptTemplate.upsert({
      where: { id: 'sample-rpp-1' },
      update: {},
      create: {
        id: 'sample-rpp-1',
        categoryId: rppCategory.id,
        title: 'RPP Harian',
        description: 'Template untuk membuat Rencana Pelaksanaan Pembelajaran harian',
        promptTemplate: `Buatkan Rencana Pelaksanaan Pembelajaran (RPP) untuk mata pelajaran {subject} kelas {grade} dengan topik {topic}. Durasi pembelajaran adalah {duration}. Tujuan pembelajaran: {learning_objectives}.

RPP harus mencakup:
1. Identitas Pembelajaran (Satuan Pendidikan, Kelas, Alokasi Waktu)
2. Kompetensi Inti dan Kompetensi Dasar
3. Tujuan Pembelajaran (SMART)
4. Indikator Pencapaian Kompetensi
5. Materi Pembelajaran
6. Metode Pembelajaran (sesuai Kurikulum Merdeka)
7. Kegiatan Pembelajaran:
   - Pendahuluan (10 menit)
   - Inti (70 menit)
   - Penutup (10 menit)
8. Asesmen (Diagnostik, Formatif, Sumatif)
9. Pengayaan dan Remedial
10. Refleksi Guru

Gunakan pendekatan student-centered dan integrasikan pembelajaran berdiferensiasi.`,
        variables: JSON.stringify([
          { name: 'subject', label: 'Mata Pelajaran', type: 'text', required: true },
          { name: 'grade', label: 'Kelas', type: 'text', required: true },
          { name: 'topic', label: 'Topik/Materi', type: 'text', required: true },
          { name: 'duration', label: 'Durasi', type: 'text', required: true },
          { name: 'learning_objectives', label: 'Tujuan Pembelajaran', type: 'textarea', required: true },
        ]),
        tags: JSON.stringify(['rpp', 'harian', 'kurikulum-merdeka']),
        difficulty: 'intermediate',
        estimatedTime: 30,
        isFeatured: true,
      },
    })
  }

  if (materiCategory) {
    await prisma.promptTemplate.upsert({
      where: { id: 'sample-materi-1' },
      update: {},
      create: {
        id: 'sample-materi-1',
        categoryId: materiCategory.id,
        title: 'Penjelasan Konsep',
        description: 'Template untuk menjelaskan konsep dengan mudah dipahami',
        promptTemplate: `Jelaskan konsep {concept} untuk siswa kelas {grade} dengan cara yang mudah dipahami. Gunakan {context} sebagai konteks atau analogi.

Penjelasan harus:
1. Dimulai dengan pertanyaan atau situasi yang relatable
2. Menggunakan bahasa yang sesuai dengan usia siswa
3. Menyertakan analogi atau metafora yang konkret
4. Memberikan contoh dari kehidupan sehari-hari
5. Menyertakan aktivitas interaktif sederhana untuk memahami konsep
6. Diakhiri dengan ringkasan poin-poin penting

Buat penjelasan yang engaging dan memotivasi siswa untuk belajar lebih lanjut.`,
        variables: JSON.stringify([
          { name: 'concept', label: 'Konsep', type: 'text', required: true },
          { name: 'grade', label: 'Tingkat Kelas', type: 'text', required: true },
          { name: 'context', label: 'Konteks/Situasi', type: 'textarea', required: false },
        ]),
        tags: JSON.stringify(['konsep', 'penjelasan', 'analogi']),
        difficulty: 'beginner',
        estimatedTime: 15,
        isFeatured: true,
      },
    })
  }

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10)
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      passwordHash: hashedPassword,
      role: 'admin',
      institution: 'Demo Institution',
    },
  })

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

