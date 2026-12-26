# Local API checks

Run these examples with the API on port 3000. For protected requests, set ACCESS_TOKEN in your local shell to a current API access token. Keep tokens out of this file.

```sh
curl -i http://localhost:3000/api/health
curl -i http://localhost:3000/api/ready
curl -i -H "Authorization: Bearer $ACCESS_TOKEN" http://localhost:3000/api/me
curl -i -H "Authorization: Bearer $ACCESS_TOKEN" 'http://localhost:3000/api/courses?limit=5'
```
