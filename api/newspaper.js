// api/newspaper.js

import dayjs from 'dayjs';
import fetch from 'node-fetch';
import RSS from 'rss';

export default async (req, res) => {
    const date = req.query.date || dayjs().format('YYYY-MM-DD');
    const apiUrl = `https://gateway.peopleapp.com/api/newspapers/${date}/list`;

    const response = await fetch(apiUrl, {
        headers: {
            Referer: 'https://www.peopleapp.com/newspaper',
            'User-Agent': 'Mozilla/5.0 (RSS Generator)'
        }
    });
    const json = await response.json();

    const feed = new RSS({
        title: `人民日报 - 数字报 ${date}`,
        site_url: 'https://www.peopleapp.com/newspaper',
        feed_url: `https://${req.headers.host}/api/newspaper?date=${date}`,
        language: 'zh-cn',
    });

    if (json?.data?.items) {
        json.data.items.forEach(item => {
            feed.item({
                title: item.title,
                description: item.digest ? `<p>${item.digest}</p><img src="${item.thumbnail}" />` : `<img src="${item.thumbnail}" />`,
                url: item.share_url,
                date: new Date(),
            });
        });
    }

    res.status(200)
       .setHeader('Content-Type', 'application/rss+xml; charset=UTF-8')
       .send(feed.xml({ indent: true }));
};
