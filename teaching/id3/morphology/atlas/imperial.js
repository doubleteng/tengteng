/* Convert display copy only. Original drawing identifiers, member keys and model coordinates are retained. */
(function (root) {
  'use strict';

  const number = /[+−-]?(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)/.source;
  const join = /(?:\s*[×xX–—/]\s*|\s+\+\s+|,\s+(?:(?:and|or)\s+)?|\s+(?:by|to|and|or)\s+|-)/.source;
  const unit = /(?:(?:(?:sq(?:uare)?|cu(?:bic)?)\.?\s+)(?:(?:milli|centi|kilo)?met(?:er|re)s?|mm|cm|km|m)|(?:milli|centi|kilo)?met(?:er|re)s?|(?:mm|cm|km|m)(?:[²³]|\^[23]|[23])?|sqm)/.source;
  const dimensions = new RegExp('(?<![\\w.])('+number+'(?:'+join+number+')*)[ \\t]*(?:-(?=[a-z]))?('+unit+')(?![a-zA-Z\\d²³])','g');
  const words = {one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twenty:20,thirty:30};
  const wordsInMeasures = new RegExp('\\b('+Object.keys(words).join('|')+')[- ](?=(?:(?:milli|centi|kilo)?met(?:er|re)s?)\\b)','gi');
  const digits = new RegExp(number,'g');
  const fmt = new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
  const inchMetres = 0.0254, footMetres = 0.3048;

  function convert(values, sourceUnit) {
    const power = /^sq|²|2$/.test(sourceUnit) ? 2 : /^cu|³|3$/.test(sourceUnit) ? 3 : 1;
    const base = sourceUnit.replace(/^(?:sq(?:uare)?|cu(?:bic)?)\.?\s+/, '');
    const small = /^(?:mm|cm|milli|centi)/.test(base);
    const metreScale = /^(?:mm|milli)/.test(base) ? .001 :
      /^(?:cm|centi)/.test(base) ? .01 :
      /^(?:km|kilo)/.test(base) ? 1000 : 1;
    const factor = (metreScale / (small ? inchMetres : footMetres)) ** power;
    const suffix = (small ? 'in' : 'ft') + (power===2?'²':power===3?'³':'');
    const converted = values.replace(digits, (raw, offset) => {
      // Between two consecutive unsigned numbers a hyphen denotes a range.
      const range = raw[0]==='-' && offset>0 && /\d/.test(values[offset-1]);
      const value = Number(raw.replaceAll(',','').replace('−','-')) * factor;
      return (range?'–':raw[0]==='+'?'+':value<0?'−':'')+fmt.format(Math.abs(value));
    });
    return converted+' '+suffix;
  }

  function text(value) {
    if(typeof value!=='string'||!value)return value;
    // Catalogue filenames, including model numbers such as "003M", are original identifiers.
    if(/^https?:\/\//.test(value)||/\.(?:jpe?g|png|webp|pdf|dwg|3dm|skp|gif|docx?)$/i.test(value))return value;
    return value.replace(wordsInMeasures,(_,word)=>words[word.toLowerCase()]+' ')
      .replace(dimensions,(_,values,sourceUnit)=>convert(values,sourceUnit));
  }

  const visibleFields = new Set(['summary','scaleNote','body','title','look','scope','note','label',
    'why','reading','question','intro','system','basis','revision','limits','checked','corrections']);
  const displayArrays = new Set(['options']);
  const preserved = new Set(['evidence','references','sourceNotes','source','sourceTitle','url','credit','locator',
    'image','unit','name','at','focus','clip','compare','previousCompare','id','index','pages','folder']);

  // Whitelisting text fields keeps selectors and functions in the source coordinate system.
  function normalize(record) {
    if(!record || typeof record!=='object')return record;
    for(const [key,value] of Object.entries(record)){
      if(preserved.has(key))continue;
      if(typeof value==='string' && visibleFields.has(key))record[key]=text(value);
      else if(Array.isArray(value)&&displayArrays.has(key))record[key]=value.map(text);
      else if(value && typeof value==='object')normalize(value);
    }
    return record;
  }

  function prepareAtlas() {
    normalize(root.ATLAS);
    normalize(root.ATLAS_REVIEWS);
    normalize(root.ATLAS_LATERAL);
    for(const items of Object.values(root.ATLAS_MEDIA||{})){
      for(const item of items){
        const converted=text(item.title);
        if(converted!==item.title){
          item.sourceTitle=item.sourceTitle||item.title;
          item.title=converted;
        }
      }
    }
  }
  root.AtlasImperial=Object.freeze({text,normalize,prepareAtlas});
})(typeof window==='undefined'?globalThis:window);
