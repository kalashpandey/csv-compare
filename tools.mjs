import {compare} from './engines/csvdiff.mjs'

export const limit = 2 * 1024 * 1024
const fieldLimit = 512 * 1024

export function decode(bytes) {
  return JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes))
}

const definitions = {
  csvdiff: {
    description: 'Compare two CSVs by one or two shared key columns. Return change counts and up to 50 row references without values.',
    fields: {before:'Original CSV text', after:'New CSV text', key:'Shared key column name'},
    optional: {ignoreColumns:'JSON string containing an array of distinct non-key header names to skip',secondKey:'Second distinct key column name for matching pairs'},
    run(args) {
      const ignoreColumns = args.ignoreColumns === undefined ? [] : JSON.parse(args.ignoreColumns)
      const {counts,events,truncated,ignoredColumnCount} = compare({...args,ignoreColumns})
      return {counts, ...(ignoredColumnCount ? {ignoredColumnCount} : {}), events:events.slice(0,50).map(({kind,beforeRow,afterRow})=>({kind,beforeRow,afterRow})),
        truncated:Boolean(truncated || events.length>50)}
    }
  }
}

export const tools = Object.entries(definitions).map(([name,{description,fields,optional={}}])=>({
  name, description,
  inputSchema:{
    type:'object',
    properties:Object.fromEntries(Object.entries({...fields,...optional}).map(([key,description])=>
      [key,{type:'string',minLength:1,maxLength:['key','secondKey'].includes(key)?128:fieldLimit,description}])),
    required:Object.keys(fields), additionalProperties:false
  },
  annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}
}))

export const record = value => value !== null && typeof value==='object' && !Array.isArray(value)

export async function invoke(name,args) {
  const tool = tools.find(t=>t.name===name)
  if (!tool) throw new Error('Unknown tool. Choose csvdiff.')
  const {required,properties} = tool.inputSchema
  if (!record(args) || required.some(k=>!Object.hasOwn(args,k)) ||
    Object.entries(args).some(([k,v])=>{
      if (!Object.hasOwn(properties,k)) return true
      if (v===undefined && !required.includes(k)) return false
      return typeof v!=='string' || !v.trim() || Buffer.byteLength(v)>fieldLimit ||
        v.length>properties[k].maxLength || /\p{Cs}/u.test(v)
    })) {
    throw new Error('Supply nonempty UTF-8 strings up to 512 KiB each. Required fields are '+required.join(', ')+'.'+
      (name==='csvdiff'?' Optional secondKey. Limit each key name to 128 characters.':''))
  }
  // Never surface a parser exception containing submitted content to the client.
  try { return await definitions[name].run(args) }
  catch {
    throw new Error({
      csvdiff:'Check that both files contain the selected distinct key columns. Check excluded columns, headers, row widths and size limits. See API.md.',
    }[name])
  }
}
