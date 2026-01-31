// Client-side API functions for server reservations

export async function fetchServerReservations(serverId = null) {
    const url = serverId
        ? `/api/serverReservations?serverId=${serverId}`
        : '/api/serverReservations';

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Failed to fetch server reservations');
    }
    return response.json();
}

export async function createServerReservation(reservation) {
    const response = await fetch('/api/serverReservations', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(reservation),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create server reservation');
    }

    return response.json();
}

export async function deleteServerReservation(id) {
    const response = await fetch(`/api/serverReservations?id=${id}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error('Failed to delete server reservation');
    }

    return response.json();
}
