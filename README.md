# Angular 9 + Akita + Spring Boot 勤怠管理アプリ

Angular 9 と Akita を使った Feature ベース設計の勤怠管理アプリです。バックエンドには Spring Boot を追加し、Angular 側は Akita の Store / Query / Service 構成を保ったまま REST API と連携します。起動直後の保険として localStorage 復元も残しています。

## 1. 完全なディレクトリ構成

```text
.
├── Dockerfile
├── backend
│   ├── Dockerfile
│   ├── pom.xml
│   └── src
│       └── main
│           ├── java
│           │   └── com
│           │       └── example
│           │           └── kintai
│           │               ├── KintaiApiApplication.java
│           │               ├── attendance
│           │               │   ├── controller
│           │               │   │   └── AttendanceController.java
│           │               │   ├── dto
│           │               │   │   ├── AttendanceRecordResponse.java
│           │               │   │   ├── ClockInRequest.java
│           │               │   │   └── MonthlySummaryResponse.java
│           │               │   ├── model
│           │               │   │   ├── AttendanceRecord.java
│           │               │   │   ├── AttendanceStatus.java
│           │               │   │   └── BreakPeriod.java
│           │               │   ├── repository
│           │               │   │   └── AttendanceRepository.java
│           │               │   └── service
│           │               │       └── AttendanceService.java
│           │               └── common
│           │                   └── ApiExceptionHandler.java
│           └── resources
│               └── application.yml
├── docker-compose.yml
├── package.json
├── proxy.conf.js
├── angular.json
├── tsconfig.json
├── tsconfig.app.json
├── browserslist
├── README.md
└── src
    ├── index.html
    ├── main.ts
    ├── polyfills.ts
    ├── styles.scss
    ├── environments
    │   ├── environment.ts
    │   └── environment.prod.ts
    └── app
        ├── app.module.ts
        ├── app.component.ts
        ├── app.component.html
        ├── app.component.scss
        └── features
            └── attendance
                ├── attendance.module.ts
                ├── models
                │   └── attendance.model.ts
                ├── state
                │   ├── attendance-api.service.ts
                │   ├── attendance.store.ts
                │   ├── attendance.query.ts
                │   └── attendance.service.ts
                ├── components
                │   ├── attendance-action-panel
                │   │   ├── attendance-action-panel.component.ts
                │   │   ├── attendance-action-panel.component.html
                │   │   └── attendance-action-panel.component.scss
                │   ├── attendance-table
                │   │   ├── attendance-table.component.ts
                │   │   ├── attendance-table.component.html
                │   │   └── attendance-table.component.scss
                │   └── monthly-summary
                │       ├── monthly-summary.component.ts
                │       ├── monthly-summary.component.html
                │       └── monthly-summary.component.scss
                └── pages
                    ├── attendance-input-page
                    │   ├── attendance-input-page.component.ts
                    │   └── attendance-input-page.component.html
                    ├── attendance-list-page
                    │   ├── attendance-list-page.component.ts
                    │   └── attendance-list-page.component.html
                    └── monthly-summary-page
                        ├── monthly-summary-page.component.ts
                        ├── monthly-summary-page.component.html
                        └── monthly-summary-page.component.scss
```

## 2. Akita Store / Query / Service の役割

| 層 | ファイル | 役割 |
| --- | --- | --- |
| Store | `attendance.store.ts` | 勤怠状態の保持。`AttendanceState` と初期状態を定義する。 |
| Query | `attendance.query.ts` | 状態の取得、日別/月別フィルタ、勤務時間計算、表示用フォーマットを担当する。 |
| API Service | `attendance-api.service.ts` | Spring Boot の REST API 呼び出しを担当する。 |
| Service | `attendance.service.ts` | 出勤、退勤、休憩開始/終了、削除などの状態更新ユースケースを担当し、API 結果を Store に反映する。 |

Component は Store を直接更新しません。画面イベントは Service へ渡し、表示用データは Query から Observable として取得します。

## 3. モデル設計

```ts
export type AttendanceStatus = 'not_started' | 'working' | 'on_break' | 'finished';

export interface BreakPeriod {
  id: string;
  startAt: string;
  endAt?: string;
}

export interface AttendanceRecord {
  id: string;
  workDate: string;
  clockInAt?: string;
  clockOutAt?: string;
  breaks: BreakPeriod[];
  status: AttendanceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceSummary {
  month: string;
  totalWorkMinutes: number;
  workDays: number;
}
```

`workDate` は `YYYY-MM-DD`、日時は ISO 文字列で保持します。API 化する場合もこの形なら JSON として扱いやすく、Spring Boot 側の DTO に移しやすいです。

## 4. 状態管理コード

### Store

```ts
export interface AttendanceState {
  records: AttendanceRecord[];
}

export function createInitialState(): AttendanceState {
  return { records: [] };
}

@Injectable({ providedIn: 'root' })
@StoreConfig({ name: 'attendance' })
export class AttendanceStore extends Store<AttendanceState> {
  constructor() {
    super(createInitialState());
  }
}
```

### Query

```ts
records$ = this.select(state => state.records).pipe(
  map(records => this.sortByWorkDateDesc(records))
);

selectMonthlySummary(month: string): Observable<AttendanceSummary> {
  return this.selectMonthlyRecords(month).pipe(
    map(records => ({
      month,
      workDays: records.length,
      totalWorkMinutes: records.reduce(
        (total, record) => total + this.calculateWorkMinutes(record),
        0
      )
    }))
  );
}

calculateWorkMinutes(record: AttendanceRecord): number {
  if (!record.clockInAt || !record.clockOutAt) {
    return 0;
  }

  const totalMinutes = this.diffMinutes(record.clockInAt, record.clockOutAt);
  const breakMinutes = record.breaks.reduce((total, breakPeriod) => {
    return breakPeriod.endAt
      ? total + this.diffMinutes(breakPeriod.startAt, breakPeriod.endAt)
      : total;
  }, 0);

  return Math.max(totalMinutes - breakMinutes, 0);
}
```

### Service

```ts
clockIn(workDate: string): void {
  this.api.clockIn(workDate).subscribe(record => this.upsertRecord(record));
}

clockOut(recordId: string): void {
  this.api.clockOut(recordId).subscribe(record => this.upsertRecord(record));
}
```

## 5. Component 設計

Page Component は Query と Service を接続するコンテナです。業務ロジックは持たず、Observable をテンプレートへ渡します。

```ts
export class AttendanceListPageComponent {
  records$ = this.query.records$;
  calculateWorkMinutes = this.query.calculateWorkMinutes.bind(this.query);
  formatMinutes = this.query.formatMinutes.bind(this.query);

  constructor(
    private attendanceService: AttendanceService,
    private query: AttendanceQuery
  ) { }

  remove(recordId: string): void {
    this.attendanceService.remove(recordId);
  }
}
```

Presentational Component は `@Input()` と `@Output()` のみで構成し、画面表示とイベント発火に集中します。

```html
<app-attendance-table
  [records]="(records$ | async) || []"
  [calculateWorkMinutes]="calculateWorkMinutes"
  [formatMinutes]="formatMinutes"
  (remove)="remove($event)"
></app-attendance-table>
```

## 6. 勤怠ロジック設計

勤務時間は Query の `calculateWorkMinutes()` で計算します。

```text
勤務時間 = 退勤時刻 - 出勤時刻 - 完了済み休憩時間
```

設計ルール:

- 出勤は同一勤務日に 1件だけ登録できます。
- 休憩開始は `working` 状態のときだけ可能です。
- 休憩終了は `on_break` 状態のときだけ可能です。
- 退勤時に未終了の休憩があれば、退勤時刻で自動終了します。
- 退勤済みのレコードは勤務時間計算対象になります。
- 月別集計は `workDate` の `YYYY-MM` 前方一致で対象月を抽出します。

## 7. Docker での起動方法

Angular 9 は Node.js 12 系との組み合わせを前提にしています。このリポジトリの Angular 用 Dockerfile は `node:12.22.12-alpine` を使用します。Spring Boot API は `backend/Dockerfile` から Maven + Java 8 で起動します。

```bash
docker compose up app-dev
```

`app-dev` は `api-dev` に依存しているため、上記コマンドで Angular と Spring Boot が起動します。起動後、ブラウザで以下を開きます。

```text
http://localhost:4200
```

API は以下で起動します。

```text
http://localhost:8080/api/attendance
```

ローカルで直接起動する場合:

```bash
npm install
npm start
```

ローカルの Node.js が 17 以上の場合、Angular 9 の webpack 4 が OpenSSL の互換性エラーで止まることがあります。その場合は Node.js 12 系を使うか、Docker 起動を利用してください。

## Spring Boot API

| Method | Path | 内容 |
| --- | --- | --- |
| GET | `/api/attendance` | 勤怠一覧取得 |
| POST | `/api/attendance/clock-in` | 出勤登録 |
| POST | `/api/attendance/{recordId}/clock-out` | 退勤登録 |
| POST | `/api/attendance/{recordId}/breaks/start` | 休憩開始 |
| POST | `/api/attendance/{recordId}/breaks/end` | 休憩終了 |
| DELETE | `/api/attendance/{recordId}` | 勤怠削除 |
| GET | `/api/attendance/monthly-summary?month=YYYY-MM` | 月別集計取得 |

現在の Repository はインメモリです。DB 化する場合は `AttendanceRepository` を Spring Data JPA の Repository に置き換え、`AttendanceRecord` と `BreakPeriod` を Entity 化します。

## 画面

- `/attendance/input`: 勤怠入力画面
- `/attendance/list`: 日別勤怠一覧画面
- `/attendance/monthly-summary`: 月間集計画面
