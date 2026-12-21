import {test} from 'node:test'
import assert from 'node:assert/strict'
import {checkHook,onMessage} from '../lib/telegram.mjs'
import {digest} from '../lib/auth.mjs'
test('Webhook requires expected secret and ignores forwarded and mismatched contacts',async()=>{
Object.assign(process.env,{IQ_DATABASE_URL:'test',IQ_SECRET:crypto.randomUUID(),IQ_TELEGRAM_TOKEN:'test',IQ_TELEGRAM_BOT:'test_bot'})
assert.equal(checkHook('telegram-webhook-v1'),false)
assert.equal(checkHook('wrong'),false)
assert.equal(checkHook(digest('telegram-webhook-v1')),true)
const m={chat:{type:'private',id:2},from:{id:2},contact:{user_id:1,phone_number:'+998000000000'}}
const deny=()=>assert.fail('invalid contact reached database')
await onMessage(deny,m,async(_,data)=>assert.ok(!/\d{6}/.test(data.text)))
await onMessage(deny,{...m,forward_origin:{}},deny)
await onMessage(deny,{...m,chat:{type:'group',id:1}},deny)
})
