import httpx
from app.config import settings
from typing import List, Dict, Optional

class YoutubeService:
    def __init__(self):
        self.api_key = settings.YOUTUBE_API_KEY
        self.base_url = "https://www.googleapis.com/youtube/v3"

    async def search_educational_videos(self, query: str, max_results: int = 5) -> List[Dict]:
        """
        Searches for educational videos on YouTube.
        """
        if not self.api_key or self.api_key == "placeholder_youtube_key":
            return []

        async with httpx.AsyncClient() as client:
            params = {
                "part": "snippet",
                "q": f"{query} educational lesson",
                "type": "video",
                "videoEmbeddable": "true",
                "maxResults": max_results,
                "key": self.api_key
            }
            response = await client.get(f"{self.base_url}/search", params=params)
            if response.status_code != 200:
                return []
            
            data = response.json()
            videos = []
            for item in data.get("items", []):
                videos.append({
                    "id": item["id"]["videoId"],
                    "title": item["snippet"]["title"],
                    "thumbnail": item["snippet"]["thumbnails"]["medium"]["url"],
                    "channel": item["snippet"]["channelTitle"]
                })
            return videos

youtube_service = YoutubeService()
