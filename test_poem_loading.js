// 测试诗词加载
async function testPoemLoading() {
  const testIds = [
    '駱賓王-在嶽詠蟬',
    '李白-靜夜思',
    '王之渙-登鸛雀樓'
  ]

  for (const id of testIds) {
    console.log(`\n测试 ID: ${id}`)
    
    const sources = [
      '/data/全唐诗/唐诗三百首.json',
      '/data/全唐诗/唐诗补录.json',
    ]

    for (const source of sources) {
      try {
        const res = await fetch(source)
        if (!res.ok) {
          console.log(`  ${source}: 响应失败 (${res.status})`)
          continue
        }
        
        const data = await res.json()
        
        const foundPoem = data.find(p => {
          const poemTitle = p.title || p.rhythmic || p.name || ''
          const poemAuthor = p.author || ''
          
          const poemId1 = `${poemAuthor}-${poemTitle}`.toLowerCase()
          const searchId = id.toLowerCase()
          
          return poemId1 === searchId || poemTitle === searchId
        })
        
        if (foundPoem) {
          console.log(`  ✓ 在 ${source} 中找到诗词`)
          console.log(`    Title: ${foundPoem.title}, Author: ${foundPoem.author}`)
          break
        }
      } catch (err) {
        console.log(`  ${source}: 加载失败 - ${err.message}`)
      }
    }
  }
}

// 在控制台中运行
testPoemLoading()
