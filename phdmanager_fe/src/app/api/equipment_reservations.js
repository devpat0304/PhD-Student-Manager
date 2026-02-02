// Client-side API functions for equipment reservations

export async function fetchReservations(equipmentId = null) {
    const url = equipmentId
        ? `/api/equipmentReservations?equipmentId=${equipmentId}`
        : '/api/equipmentReservations';

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Failed to fetch reservations');
    }
    return response.json();
}

export async function createReservation(reservation) {
    const response = await fetch('/api/equipmentReservations', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(reservation),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create reservation');
    }

    return response.json();
}

export async function deleteReservation(id) {
    const response = await fetch(`/api/equipmentReservations?id=${id}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error('Failed to delete reservation');
    }

    return response.json();
}
