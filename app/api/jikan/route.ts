import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const ep = searchParams.get('ep');
  const malId = searchParams.get('malId');

  // Mode A: Auto-Fill Episode Title
  if (ep) {
    try {
      let id = malId;
      if (!id && q) {
        const u = new URL('https://' + 'api.jikan.moe/v4/anime');
        u.searchParams.set('q', q);
        u.searchParams.set('limit', '1');
        const sRes = await fetch(u.toString());
        const sJson = await sRes.json();
        id = sJson.data?.[0]?.mal_id;
      }
      if (id) {
        const epRes = await fetch(`https://${'api.jikan.moe'}/v4/anime/${id}/episodes/${ep}`);
        if (epRes.ok) {
          const epJson = await epRes.json();
          const title = epJson.data?.title || epJson.data?.title_romanji || '';
          if (title) return NextResponse.json({ episode_title: title });
        }
      }
    } catch {}
    return NextResponse.json({ episode_title: `Episode ${ep}` });
  }

  if (!q.trim()) return NextResponse.json({ error: 'Empty query' }, { status: 400 });

  // 1. Try AniList (Best for Anime & Anime Movies like Your Name, Suzume, Demon Slayer Movie)
  try {
    const aniRes = await fetch(`https://${'graphql.anilist.co'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `query ($search: String) { Media(search: $search, type: ANIME) { idMal title { english romaji } format description(asHtml: false) episodes coverImage { extraLarge } bannerImage } }`,
        variables: { search: q },
      }),
    });
    if (aniRes.ok) {
      const aniJson = await aniRes.json();
      const m = aniJson.data?.Media;
      // Only return if title reasonably matches query so Hollywood movies pass to Movie APIs
      const fetchedTitle = (m?.title?.english || m?.title?.romaji || '').toLowerCase();
      if (m && (fetchedTitle.includes(q.toLowerCase()) || q.toLowerCase().includes(fetchedTitle.split(' ')[0]))) {
        return NextResponse.json({
          mal_id: m.idMal || null,
          title: m.title?.english || m.title?.romaji || q,
          type: m.format === 'MOVIE' ? 'movie' : 'series',
          description: (m.description || '').replace(/<[^>]*>?/gm, ''),
          poster_url: m.coverImage?.extraLarge || '',
          banner_url: m.bannerImage || m.coverImage?.extraLarge || '',
          total_episodes: m.episodes || 1,
        });
      }
    }
  } catch {}

  // 2. Try iTunes Movies API (Best for All Animated & Hollywood/Bollywood Movies)
  try {
    const movUrl = new URL(`https://itunes.https://apple.com`);
    movUrl.searchParams.set('term', q);
    movUrl.searchParams.set('media', 'movie');
    movUrl.searchParams.set('limit', '1');
    const movRes = await fetch(movUrl.toString());
    if (movRes.ok) {
      const movJson = await movRes.json();
      const mv = movJson.results?.[0];
      if (mv?.trackName) {
        const highResImg = (mv.artworkUrl100 || '').replace('100x100bb', '1200x1200bb');
        return NextResponse.json({
          mal_id: null,
          title: mv.trackName,
          type: 'movie',
          description: mv.longDescription || mv.shortDescription || `${mv.trackName} (${mv.primaryGenreName || 'Movie'})`,
          poster_url: highResImg,
          banner_url: highResImg,
          total_episodes: 1,
        });
      }
    }
  } catch {}

  // 3. Try TVMaze API (Best for Cartoons & TV Shows like Ben 10, Tom & Jerry, SpongeBob)
  try {
    const tvUrl = new URL(`https://api.https://tvmaze.com`);
    tvUrl.searchParams.set('q', q);
    const tvRes = await fetch(tvUrl.toString());
    if (tvRes.ok) {
      const tv = await tvRes.json();
      if (tv?.name) {
        return NextResponse.json({
          mal_id: null,
          title: tv.name,
          type: 'series',
          description: (tv.summary || '').replace(/<[^>]*>?/gm, ''),
          poster_url: tv.image?.original || tv.image?.medium || '',
          banner_url: tv.image?.original || tv.image?.medium || '',
          total_episodes: 24,
        });
      }
    }
  } catch {}

  return NextResponse.json({ error: 'Koi movie, anime ya cartoon nahi mila' }, { status: 404 });
}




