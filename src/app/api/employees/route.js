import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'db.json');

const readDB = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const writeDB = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

/* ===================== GET ===================== */
export async function GET(req) {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status'); // active | archived

    let { employees } = readDB();

    if (status === 'archived') {
        employees = employees.filter(e => e.deletedAt);
    } else {
        employees = employees.filter(e => !e.deletedAt);
    }

    return NextResponse.json(employees);
}

/* ===================== POST ===================== */
export async function POST(req) {
    const body = await req.json();
    const db = readDB();

    const newEmployee = {
        id: Date.now(),
        ...body,
        deletedAt: null,
    };

    db.employees.push(newEmployee);
    writeDB(db);

    return NextResponse.json(newEmployee, { status: 201 });
}

/* ===================== PATCH ===================== */
export async function PATCH(req) {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    const updates = await req.json();

    const db = readDB();
    const index = db.employees.findIndex(e => e.id === id);

    if (index === -1) {
        return NextResponse.json({ message: 'Not found' }, { status: 404 });
    }

    db.employees[index] = { ...db.employees[index], ...updates };
    writeDB(db);

    return NextResponse.json(db.employees[index]);
}

/* ===================== DELETE ===================== */
export async function DELETE(req) {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));

    const db = readDB();
    db.employees = db.employees.filter(e => e.id !== id);
    writeDB(db);

    return NextResponse.json({ success: true });
}
