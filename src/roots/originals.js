import editorial from './editorial.json'
import power from './power.json'
import school from './school.json'
import first from './first.json'
import library from './library.json'
import more from './more.json'
export const stories = [school,...more.filter(s=>s.id==='linkup'),...power,...first,...more.filter(s=>s.id!=='linkup')].map(s=>({
 ...s,...editorial[s.id],action:s.action||editorial[s.id].action
}))
stories.push(...library)
