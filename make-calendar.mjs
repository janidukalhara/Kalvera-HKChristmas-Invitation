import fs from 'node:fs';
import vm from 'node:vm';

export function writeCalendar() {
  const config = {window: {}};
  vm.runInNewContext(fs.readFileSync('dist/event.js', 'utf8'), config);
  const party = config.window.party;
  const utc = value => new Date(value).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const instant = (date, time) => utc(date + 'T' + time + ':00' + party.offset);
  const escape = value => value.replaceAll('\\','\\\\').replaceAll('\n','\\n').replace(/[,;]/g, char => '\\'+char);
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kalvera Digital//Christmas//EN','CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', 'UID:christmas-'+party.date+'@kalvera.digital', 'DTSTAMP:'+utc(new Date()),
    'DTSTART:'+instant(party.date,party.time),'DTEND:'+instant(party.endDate,party.endTime),
    'SUMMARY:'+escape(party.title),'LOCATION:'+escape(party.venue+', '+party.locality),
    'DESCRIPTION:'+escape((party.preview ? 'Sample invitation. ' : '')+'Hosted by '+party.hosts),
    'END:VEVENT','END:VCALENDAR'];
  const folded = lines.map(line => {
    let output = '', bytes = 0;
    for (const char of line) {
      const size = Buffer.byteLength(char);
      if (bytes + size > 75) {output += '\r\n '; bytes = 1;}
      output += char; bytes += size;
    }
    return output;
  });
  fs.writeFileSync('dist/Christmas-by-Candlelight.ics',folded.join('\r\n')+'\r\n');
}
