// Compact, fictional task steps; all currency is game-only.
export const HANDOFFS={
 'tokyo-m03':{zoneId:'tokyo-z03',ja:'レジ',zh:'收银台',instruction:'把水和饭团带到收银台'},
 'kyoto-m02':{zoneId:'kyoto-z02',ja:'お盆',zh:'托盘',instruction:'把茶和点心放到托盘'},
 'fukuoka-m01':{zoneId:'fukuoka-z02',ja:'お土産',zh:'礼物选择处',instruction:'比较两家店后选择一份礼物'}
};
export const PAYMENT={questId:'osaka-m03',zoneId:'osaka-z02',ja:'お会計',zh:'付款处',tender:{ja:'千円',zh:'一千日元'},cost:800,paid:1000,correct:'two-hundred',options:[{id:'two-hundred',ja:'二百円',zh:'二百日元'},{id:'five-hundred',ja:'五百円',zh:'五百日元'}]};
export const WEATHER={questId:'sapporo-m03',weatherZone:'sapporo-z01',weather:{ja:'雪',zh:'天气牌：雪'},other:{ja:'晴れ',zh:'天气牌：晴'},zoneId:'sapporo-z03',ja:'休憩所',zh:'室内休息处'};
export const NARA_MEETING={questId:'nara-m02',zoneId:'nara-z02',ja:'案内所の入口',zh:'服务处集合点',routeId:'meeting'};
