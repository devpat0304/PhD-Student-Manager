import { NextResponse } from 'next/server';
import { getWorkItems, updateWorkItem, addWorkItem, deleteWorkItem } from '@/backend/repositories/workitems';

export async function GET() {
    try {
        const result = await getWorkItems();
        if (result.success) {
            return NextResponse.json(result.data, { status: 200 });
        } else {
            return NextResponse.json({ error: 'Failed to fetch work items' }, { status: 400 });
        }  
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const workItem = await request.json();
        const result = await addWorkItem(workItem);
        if (result.success) {
            return NextResponse.json(result.data, { status: 201 });
        } else {
            return NextResponse.json({ error: 'Failed to add work item' }, { status: 400 });
        }
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
export async function PUT(request) {
    try {
        const { id, updatedWorkItem } = await request.json();
        const result = await updateWorkItem(id, updatedWorkItem);
        if (result.success) {
            return NextResponse.json(result.data, { status: 200 });
        } else {
            return NextResponse.json({ error: 'Failed to update work item' }, { status: 400 });
        }
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(request) {
    try {
        const { id } = await request.json();
        const result = await deleteWorkItem(id);
        if (result.success) {
            return NextResponse.json(result.data, { status: 200 });
        } else {
            return NextResponse.json({ error: 'Failed to delete work item' }, { status: 400 });
        }
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

