/** わざと素っ気ない404 */
export function NotFound() {
  return (
    <html>
      <head>
        <title>404 Not Found</title>
      </head>
      <body bgcolor="#FFFFFF" text="#000000">
        <h1>Not Found</h1>
        <p>The requested URL was not found on this server.</p>
        <p>
          <font color="#FF0000">
            <b>お探しのページは移転または削除されました。</b>
          </font>
          <a href="/">トップページ</a>からお探し下さい。
        </p>
        <hr />
        <address>Apache/1.3.27 Server at www.fuwa-room.example Port 80</address>
      </body>
    </html>
  );
}
