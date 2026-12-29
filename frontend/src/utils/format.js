export function formatINR(amount) {
    return `₹${Math.round(Number(amount || 0)).toLocaleString('en-IN')}`;
}

export function formatDate(dateInput) {
    if (!dateInput) return '';
    return new Date(dateInput).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

export function optimizeCloudinaryUrl(url, width = 700) {
    if (!url) return '';
    if (url.includes('res.cloudinary.com') && url.includes('/upload/') && !url.includes('f_auto')) {
        return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
    }
    if (url.includes('images.unsplash.com') && url.includes('w=')) {
        return url.replace(/w=\d+/, `w=${width}`);
    }
    return url;
}

export const FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1483985988635-76728e1935b8?auto=format&fit=crop&w=700&q=80';
