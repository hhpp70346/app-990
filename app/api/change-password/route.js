// app/api/change-password/route.js
import mysql from 'mysql2/promise';
import { NextResponse } from 'next/server';

const dbConfig = {
  host: "localhost",
  user: "root",
  password: "",
  database: "A1"
};

export async function POST(request) {
  const { currentPassword, newPassword, username } = await request.json();

  if (!username || !currentPassword || !newPassword) {
    return NextResponse.json(
      { success: false, message: "جميع الحقول مطلوبة" },
      { status: 400 }
    );
  }

  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);

    // التحقق من كلمة المرور الحالية
    const [users] = await connection.execute(
      "SELECT id FROM users WHERE username = ? AND password = ?",
      [username, currentPassword]
    );

    if (users.length === 0) {
      return NextResponse.json(
        { success: false, message: "كلمة المرور الحالية غير صحيحة" },
        { status: 401 }
      );
    }

    // تحديث كلمة المرور
    await connection.execute(
      "UPDATE users SET password = ? WHERE username = ?",
      [newPassword, username]
    );

    return NextResponse.json({
      success: true,
      message: "تم تغيير كلمة المرور بنجاح"
    });

  } catch (error) {
    console.error("Change password error:", error);
    return NextResponse.json(
      { success: false, message: "حدث خطأ داخلي في الخادم" },
      { status: 500 }
    );
  } finally {
    if (connection) connection.end();
  }
}