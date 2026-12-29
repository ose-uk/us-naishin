// 曜日の配列（日本語表記）
const daysOfWeek = ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"];

// 月の名称
const moonPhaseNameMaster = [
    "新月",
    "二日月",
    "三日月",
    "新月から3日目",
    "新月から4日目",
    "新月から5日目",
    "新月から6日目",
    "上弦の月",
    "上弦の月",
    "満月まで6日前",
    "満月まで5日前",
    "満月まで4日前",
    "満月まで3日前",
    "十三夜月",
    "小望月",
    "満月",
    "十六夜月",
    "立待月",
    "居待月",
    "寝待月",
    "更待月",
    "新月まで8日前",
    "下弦の月",
    "下弦の月",
    "新月まで5日前",
    "新月まで4日前",
    "二十六夜月",
    "新月まで2日前",
    "新月まで1日前",
    "三十日月"
];

// 元号データ（動的対応用）
const eras = [
    { name: "令和", startYear: 2019 },
    { name: "平成", startYear: 1989 },
    { name: "昭和", startYear: 1926 },
    { name: "大正", startYear: 1912 },
    { name: "明治", startYear: 1868 }
];


// CSVファイルのパス
const rokuyouCsvUrl = './data/rokuyou.csv';
const holidayCsvUrl = './data/holiday.csv';
const flowerCsvUrl = './data/flower.csv';
const whatdayCsvUrl = './data/whatday.csv';

$(document).ready(function () {
    
    let now = new Date();

    const urlParams = new URLSearchParams(window.location.search);
    const dateParam = urlParams.get("date");
    if (dateParam && /^\d{8}$/.test(dateParam)) {
        const year = parseInt(dateParam.substring(0, 4), 10);
        const month = parseInt(dateParam.substring(4, 6), 10) - 1;
        const day = parseInt(dateParam.substring(6, 8), 10);
        now = new Date(year, month, day);
    }

    // 初期化処理の呼び出し
    insertCurrentDate(now);
    updateCountdown(now);
    insertDayOfWeek(now);

    // 月の満ち欠けを計算して表示
    const moonPhase = getMoonPhase(now);
    $('#moonPhase').text(moonPhase.name);
    $('#moonImage').attr('src', `./img/moon/${moonPhase.imageIndex}.png`);

    loadCSV(rokuyouCsvUrl, function (csvData) {
        const rokuyou = getRokuyou(csvData, now);
        $('#rokuyou').text(rokuyou || '-'); // 祝日がない場合は「-」を表示
    });
    loadCSV(holidayCsvUrl, function (csvData) {
        const holidayName = getHolidayName(csvData, now);
        $('#holiday').text(holidayName || '-'); // 祝日がない場合は「-」を表示
    });
    loadCSV(flowerCsvUrl, function (csvData) {
        const flowerData = getFlowerData(csvData, now);
        // flowerDataが存在するか確認
        if (flowerData) {
            $('#flower').text(flowerData.name || '-'); // 花の名前を表示
            $('#languageofflowers').text(flowerData.language || '-'); // 花言葉を表示
        } else {
            $('#flower').text('-'); // flowerDataがundefinedの場合は「-」を表示
            $('#languageofflowers').text('-'); 
        }
    });
    loadCSV(whatdayCsvUrl, function (csvData) {
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const day = now.getDate();
        const dayIndex = now.getDay();
        
        const specialDays = getSpecialDays(csvData, now);

        // 配列をループして<li>を生成し<ul>に追加
        specialDays.forEach(function (day) {
            $('#whatday').append(`<li>${day}</li>`);
        });

        const rawBody = `今日は${year}年${month}月${day}日の${daysOfWeek[dayIndex]}『${specialDays[0]}』です。

https://us-naishin.com/today/`;

        const lineBody = encodeURIComponent(rawBody);
        const xBody = encodeURIComponent(rawBody + ' #今日を知るサイトTODAY');
        const facebookLink = encodeURIComponent('https://us-naishin.com/today/');

        $('#facebookLink').attr('href', `https://www.facebook.com/sharer/sharer.php?u=${facebookLink}`);
        $('#xLink').attr('href', `https://twitter.com/intent/tweet?text=${xBody}`);
        $('#lineLink').attr('href', `https://line.me/R/msg/text/?${lineBody}`);
    });
});

// 和暦を計算する関数
function getJapaneseYear(year) {
    for (const era of eras) {
        if (year >= era.startYear) {
            return {
                era: era.name,
                year: year - era.startYear + 1
            };
        }
    }
    return { era: "不明", year: year }; // 明治以前の対応
}

// 現在の日付を挿入する関数
function insertCurrentDate(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    const japaneseDate = getJapaneseYear(year);

    $("#westernyear").text(year);         // 西暦
    $("#nextyear").text(year + 1);         // 西暦
    $(".month").text(month);             // 月
    $(".day").text(day);                 // 日
    $("#japaneseYear").text(japaneseDate.year); // 和暦年
    $("#era").text(japaneseDate.era);    // 元号
}

// 次の年の1月1日までのカウントダウンを更新
function updateCountdown(date) {
    const targetDate = new Date(date.getFullYear() + 1, 0, 1); // 次の年の1月1日
    const daysRemaining = Math.ceil((targetDate - date) / (1000 * 60 * 60 * 24));

    $('#daysRemaining').text(daysRemaining);
}

// 曜日を挿入する関数
function insertDayOfWeek(date) {
    const dayIndex = date.getDay();
    $("#dayofweek").text(daysOfWeek[dayIndex]);
}

// CSVファイルを読み込む関数
function loadCSV(url, callback) {
    $.ajax({
        url: url,
        method: 'GET',
        dataType: 'text',
        success: callback,
        error: function (xhr, status, error) {
            console.error('CSV読み込みエラー:', status, error);
        }
    });
}

// 今日の日付から六曜を取得する関数
function getRokuyou(csvData, date) {
    const today = `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
    const rows = csvData.split('\n').slice(1); // ヘッダーを除外

    for (const row of rows) {
        const [csvDate, rokuyou] = row.split(',');
        if (csvDate === today) {
            return rokuyou.trim(); // 日付が一致した場合の六曜を返す
        }
    }
    return null; // 該当する六曜がない場合
}

// 今日の日付から祝日を取得する関数
function getHolidayName(csvData, date) {
    const today = `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
    const rows = csvData.split('\n').slice(1); // ヘッダーを除外

    for (const row of rows) {
        const [csvDate, holidayName] = row.split(',');
        if (csvDate === today) {
            return holidayName.trim(); // 日付が一致した場合の祝日を返す
        }
    }
    return null; // 該当する祝日がない場合
}

// 今日の日付から花のデータを取得する関数
function getFlowerData(csvData, date) {
    const today = `${date.getMonth() + 1}/${date.getDate()}`;
    const rows = csvData.split('\n').slice(1); // ヘッダーを除外

    for (const row of rows) {
        const [csvDate, flowerName, flowerLanguage] = row.split(','); // CSVの各列を分割
        if (csvDate === today) {
            return {
                name: flowerName.trim(),         // 花の名前
                language: flowerLanguage.trim()  // 花言葉
            };
        }
    }
    return null; // 該当するデータがない場合
}

// 今日の日付から記念日を取得する関数
function getSpecialDays(csvData, date) {
    const today = `${date.getMonth() + 1}/${date.getDate()}`; // 今日の日付を生成
    const rows = csvData.split('\n').slice(1); // ヘッダーを除外

    for (const row of rows) {
        // ダブルクオーテーションで囲まれたカンマを考慮して分割
        const matches = row.match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g);
        if (matches) {
            const csvDate = matches[0].replace(/^"|"$/g, ''); // 最初の列 (日付)
            const specialDays = matches[1] ? matches[1].replace(/^"|"$/g, '') : ''; // 記念日（カンマを含む可能性あり）
            
            if (csvDate === today) {
                return specialDays.split('|').map(day => day.trim()); // 記念日を配列として返す
            }
        }
    }
    return []; // 該当するデータがない場合は空の配列を返す
}

// 月相（新月・上弦・満月・下弦）の時刻を求める関数
// 計算式: Jean Meeus『Astronomical Algorithms』第49章
// k: 2000年1月の新月を0とした通し番号（+0.25=上弦、+0.5=満月、+0.75=下弦）
function calculateMoonPhaseTime(k) {
    const T = k / 1236.85;
    const rad = Math.PI / 180;
    const quarter = Math.round((k - Math.floor(k)) * 4); // 0:新月 1:上弦 2:満月 3:下弦

    const E = 1 - 0.002516 * T - 0.0000074 * T * T;
    const M = (2.5534 + 29.10535670 * k - 0.0000014 * T * T) * rad;                          // 太陽の平均近点角
    const Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T * T + 0.00001238 * T ** 3) * rad; // 月の平均近点角
    const F = (160.7108 + 390.67050284 * k - 0.0016118 * T * T - 0.00000227 * T ** 3) * rad;  // 月の緯度引数
    const omega = (124.7746 - 1.56375588 * k + 0.0020672 * T * T) * rad;                      // 昇交点黄経
    const sin = Math.sin;
    const cos = Math.cos;

    // 平均の月相時刻（ユリウス日）
    let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T;

    // 月と太陽の軌道のゆがみによる補正
    if (quarter === 0 || quarter === 2) {
        const c = quarter === 0
            ? [-0.40720, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208]
            : [-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209];
        jde += c[0] * sin(Mp) + c[1] * E * sin(M) + c[2] * sin(2 * Mp) + c[3] * sin(2 * F)
            + c[4] * E * sin(Mp - M) + c[5] * E * sin(Mp + M) + c[6] * E * E * sin(2 * M)
            - 0.00111 * sin(Mp - 2 * F) - 0.00057 * sin(Mp + 2 * F) + 0.00056 * E * sin(2 * Mp + M)
            - 0.00042 * sin(3 * Mp) + 0.00042 * E * sin(M + 2 * F) + 0.00038 * E * sin(M - 2 * F)
            - 0.00024 * E * sin(2 * Mp - M) - 0.00017 * sin(omega);
    } else {
        jde += -0.62801 * sin(Mp) + 0.17172 * E * sin(M) - 0.01183 * E * sin(Mp + M)
            + 0.00862 * sin(2 * Mp) + 0.00804 * sin(2 * F) + 0.00454 * E * sin(Mp - M)
            + 0.00204 * E * E * sin(2 * M) - 0.00180 * sin(Mp - 2 * F) - 0.00070 * sin(Mp + 2 * F)
            - 0.00040 * sin(3 * Mp) - 0.00034 * E * sin(2 * Mp - M) + 0.00032 * E * sin(M + 2 * F)
            + 0.00032 * E * sin(M - 2 * F) - 0.00028 * E * E * sin(Mp + 2 * M)
            + 0.00027 * E * sin(2 * Mp + M) - 0.00017 * sin(omega);
        const W = 0.00306 - 0.00038 * E * cos(M) + 0.00026 * cos(Mp)
            - 0.00002 * cos(Mp - M) + 0.00002 * cos(Mp + M) + 0.00002 * cos(2 * F);
        jde += quarter === 1 ? W : -W;
    }

    const DELTA_T_DAYS = 70 / 86400;    // 地球時と世界時の差（約70秒）
    const UNIX_EPOCH_JD = 2440587.5;    // 1970年1月1日0時（世界時）のユリウス日
    return new Date((jde - DELTA_T_DAYS - UNIX_EPOCH_JD) * 86400000);
}

// 日付を通し日数に変換する関数（日数の差を求めるため）
function toDayNumber(date) {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

// 日付から月の名称と画像番号を取得する関数
function getMoonPhase(date) {
    const today = toDayNumber(date);
    const phaseDay = k => toDayNumber(calculateMoonPhaseTime(k));

    // 今日以前で最も近い新月を探す
    let k = Math.floor((date.getTime() - Date.UTC(2000, 0, 6)) / 86400000 / 29.530588861) + 2;
    while (phaseDay(k) > today) k--;

    const newMoon = phaseDay(k);
    const firstQuarter = phaseDay(k + 0.25);
    const fullMoon = phaseDay(k + 0.5);
    const lastQuarter = phaseDay(k + 0.75);
    const nextNewMoon = phaseDay(k + 1);

    const named = index => ({ name: moonPhaseNameMaster[index], imageIndex: index });

    if (today === firstQuarter) return named(7);
    if (today === fullMoon) return named(15);
    if (today === lastQuarter) return named(22);

    // 新月から満月まで
    if (today < fullMoon) {
        const fromNew = today - newMoon;
        const toFull = fullMoon - today;
        if (fromNew <= 6) return named(fromNew);
        if (toFull <= 6) return named(15 - toFull);
        return { name: `満月まで${toFull}日前`, imageIndex: today < firstQuarter ? 6 : 8 };
    }

    // 満月から次の新月まで
    const fromFull = today - fullMoon;
    const toNew = nextNewMoon - today;
    if (fromFull <= 5) return named(15 + fromFull);
    if (toNew === 1 && nextNewMoon - newMoon === 30) return named(29);
    if (toNew <= 5) return named(29 - toNew);
    return { name: `新月まで${toNew}日前`, imageIndex: today < lastQuarter ? 21 : 23 };
}
