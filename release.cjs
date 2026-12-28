'use strict'
// Publish source from an explicit inventory. No customer downloads or local artifacts.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const manifest = [
  '.gitignore','.github/workflows/test.yml','LICENSE','README.md','SECURITY.md','Pilot-Checklist.md','Software-Map.md',
  'Learning-Prompt.md','build.cjs','release.cjs','package.json','tsconfig.json','server.ts','backup.ts',
  'src/insights.ts','src/contracts.ts','src/engine.ts','src/ui.ts','src/events.ts','src/reports.ts','src/sales.ts',
  'src/index.html','data/conversations.json','data/intents.json',
  ...['desk.test','learning.test','operations.test','sales.test','ui.test','safety.test','insights.test','replay'].map(n=>'tests/'+n+'.cjs')
]
const images = [
  'BanglaDesk-Inbox.jpg','BanglaDesk-Basket.jpg','BanglaDesk-Delivery.jpg','BanglaDesk-Approval.jpg',
  'BanglaDesk-Order.jpg','BanglaDesk-Payment.jpg','BanglaDesk-Inventory.jpg','BanglaDesk-Product.jpg',
  'BanglaDesk-Learning.jpg','BanglaDesk-Balances.jpg'
]
function check(name, content){
  if (!manifest.includes(name)) throw Error('Outside release inventory: '+name)
  if (content.includes('\0') || /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|(?:github_pat_|gh[pousr]_)[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{16}|(?:BD_PASSWORD|BD_TEAM)\s*=\s*["'][^"']+["']/i.test(content))
    throw Error('Possible private material in '+name+'. Review locally.')
}
function run(){
  const tracked=process.argv.includes('--tracked')
  if(tracked){
    const names=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean)
    for(const name of names){
      if(images.includes(name)) continue
      if(!manifest.includes(name))throw Error('Unexpected tracked file: '+name)
      check(name,execFileSync('git',['show',':'+name],{encoding:'utf8'}))
    }
  }
  const files=manifest.map(name=>{
    if(fs.realpathSync(name)!==path.resolve(name))throw Error('Unexpected link: '+name)
    const content=fs.readFileSync(name,'utf8')
    check(name,content)
    return {name,content}
  })
  const assets=images.filter(name=>fs.existsSync(name)).map(name=>{
    if(fs.realpathSync(name)!==path.resolve(name))throw Error('Unexpected link: '+name)
    const data=fs.readFileSync(name)
    if(data[0]!==0xff||data[1]!==0xd8)throw Error('Invalid JPEG image: '+name)
    return {name,data}
  })
  if(process.argv.includes('--prepare')){
    const out='GitHub-Ready'
    fs.mkdirSync(out)
    for(const {name,content} of files){
      const target=path.join(out,name)
      fs.mkdirSync(path.dirname(target),{recursive:true})
      fs.writeFileSync(target,content,{flag:'wx'})
    }
    for(const {name,data} of assets){
      fs.writeFileSync(path.join(out,name),data,{flag:'wx'})
    }
  }
  console.log(files.length+' source files and '+assets.length+' images checked. Review the contents before sharing.')
}
module.exports={check,manifest,images}
if(require.main===module)run()

