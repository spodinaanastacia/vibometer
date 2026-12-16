import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '10s', target: 15 },
    { duration: '20s', target: 50 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = 'http://127.' + '0.0.1:' + '8000' + '/api/v1';
const DEMO_EVENT_ID = '22222222-2222-2222-2222-222222222222';

export default function () {
  const eventsRes = http.get(`${BASE_URL}/student/events`);
  check(eventsRes, {
    'Витрина доступна (200)': (r) => r.status === 200,
  });

  sleep(0.5);

  const uniqueEmail = `load_vu${__VU}_iter${__ITER}@student.ru`;
  const authPayload = JSON.stringify({
    email: uniqueEmail,
    newsletter_consent: false,
  });

  const authRes = http.post(`${BASE_URL}/student/auth/${DEMO_EVENT_ID}`, authPayload, {
    headers: { 'Content-Type': 'application/json' },
  });

  const authOk = check(authRes, {
    'Регистрация студента (200)': (r) => r.status === 200,
  });

  if (authOk) {
    const body = authRes.json();
    const eventStudentId = body.event_student_id;

    const standsRes = http.get(
      `${BASE_URL}/student/event/${DEMO_EVENT_ID}/stands?event_student_id=${eventStudentId}`
    );
    check(standsRes, {
      'Список стендов получен (200)': (r) => r.status === 200,
    });

    const stands = standsRes.json();
    if (Array.isArray(stands) && stands.length > 0) {
      const targetStand = stands[Math.floor(Math.random() * stands.length)];
      const ratingVal = Math.floor(Math.random() * 2) + 4;

      const rateRes = http.post(
        `${BASE_URL}/student/stand/${targetStand.id}/rate?event_student_id=${eventStudentId}`,
        JSON.stringify({ rating: ratingVal }),
        { headers: { 'Content-Type': 'application/json' } }
      );

      check(rateRes, {
        'Оценка стенда принята (201)': (r) => r.status === 201,
      });
    }
  }

  sleep(1);
}
