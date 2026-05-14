/**
 * 設定シートのB3セルに指示キーワードのプルダウンを設定する
 */
import { getSheetsClient, loadScoutEnv } from './google-sheets-auth.mjs';

loadScoutEnv();

const SPREADSHEET_ID = process.env.JOB_SCOUT_SPREADSHEET_ID || process.env.SPREADSHEET_ID || '1tmuRePgdiAN7xG_hQaf-Zg6bNx6S_C8-_ia0f_vHl9M';
const SETTINGS_SHEET = '設定';

// プルダウンの選択肢
const OPTIONS = [
  '【AI】業務効率化　AI　DX　サポート',
  '【ライティング】ライティング　SEO　YouTube台本',
  '【AI・ライティング】業務効率化　AI　DX　ライティング　SEO　YouTube台本',
  '【秘書・事務】秘書　事務　アシスタント　バックオフィス',
  '【指定なし】',
];

async function main() {
  const sheets = getSheetsClient();

  // シートIDを取得
  const { data } = await sheets.spreadsheets.get({
    spreadsheetId: SPREADSHEET_ID,
    fields: 'sheets.properties',
  });
  const sheet = data.sheets?.find(s => s.properties.title === SETTINGS_SHEET);
  if (!sheet) throw new Error(`シート「${SETTINGS_SHEET}」が見つかりません`);
  const sheetId = sheet.properties.sheetId;
  console.log(`シートID: ${sheetId}`);

  // B3セル（rowIndex:2, columnIndex:1）にプルダウンを設定
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SPREADSHEET_ID,
    requestBody: {
      requests: [{
        setDataValidation: {
          range: {
            sheetId,
            startRowIndex: 2,
            endRowIndex: 3,
            startColumnIndex: 1,
            endColumnIndex: 2,
          },
          rule: {
            condition: {
              type: 'ONE_OF_LIST',
              values: OPTIONS.map(v => ({ userEnteredValue: v })),
            },
            showCustomUi: true,
            strict: false,
          },
        },
      }],
    },
  });

  console.log('✅ B3セルにプルダウンを設定しました。');
  console.log('スプレッドシートの「設定」シートB3をクリックして確認してください。');
}

main().catch(e => { console.error(e.message); process.exit(1); });
