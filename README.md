
# ServiceNest – Local Home Services Marketplace

ServiceNest is a web-based platform that connects customers with local service professionals. Customers can discover nearby providers, explore services, book appointments, and track their booking status. Service providers can manage their listings and customer appointment requests.

## Features

### Customer Features
- Browse and explore local services.
- Search services by name, category, or city.
- Discover nearby service providers using an interactive map.
- View provider details, pricing, and availability.
- Book appointments with preferred date and time.
- Submit customer contact details and home address.
- View booking status and appointment history.

### Service Provider Features
- Register and list services.
- Manage service listings.
- Receive customer appointment requests.
- Accept or reject bookings.
- Mark accepted appointments as completed.
- View customer contact and appointment details.
- Navigate to customer locations using Mapbox driving directions.

### Map & Location Features
- Interactive maps powered by Mapbox.
- Discover nearby service providers.
- Display provider locations.
- Calculate driving routes.
- Show estimated travel distance and time.
- Geocode customer addresses for appointment navigation.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | Database modeling |
| EJS | Server-side templating |
| Bootstrap / CSS | User interface styling |
| JavaScript | Frontend functionality |
| Passport.js | User authentication |
| Cloudinary | Image storage |
| Mapbox GL JS | Interactive maps |
| Mapbox Directions API | Driving routes |

## Project Structure

```text
ServiceNest/
│
├── controllers/
│   ├── appointmentController.js
│   ├── serviceController.js
│   ├── reviewController.js
│   └── userController.js
│
├── models/
│   ├── appointment.js
│   ├── service.js
│   ├── review.js
│   └── user.js
│
├── routes/
│   ├── appointment.js
│   ├── service.js
│   ├── reviews.js
│   └── user.js
│
├── views/
│   ├── appointments/
│   ├── includes/
│   ├── layouts/
│   └── service/
│
├── public/
│   └── css/
│
├── utils/
├── middleware/
├── app.js
├── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/nitinsini83/ServiceNest-.git
```

### 2. Navigate to the Project

```bash
cd ServiceNest-
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory and configure the credentials required by the application.

Example:

```env
SESSION_SECRET=your_session_secret
MAPBOX_TOKEN=your_mapbox_public_token
```

Also configure your MongoDB connection and Cloudinary credentials according to the application's configuration.

**Important:** Never upload your `.env` file or private API credentials to GitHub.

### 5. Start MongoDB

Make sure your MongoDB database is running and your application is configured with the correct database connection URI.

### 6. Run the Application

```bash
npm start
```

Open your browser:

```text
http://localhost:3000
```

## Application Workflow

1. A customer explores available services.
2. The customer selects a service and books an appointment.
3. The service provider receives the booking request.
4. The provider accepts or rejects the request.
5. After acceptance, the provider can access customer navigation.
6. The provider follows the driving route to the customer's location.
7. After completing the service, the provider marks the appointment as completed.

## Future Improvements

- Real-time appointment notifications.
- Online payment integration.
- Customer booking cancellation.
- Provider live location tracking.
- Customer and provider ratings.
- Improved appointment scheduling.
- Responsive mobile experience.

## Author

**Nitin Saini**

GitHub: https://github.com/nitinsini83

## License

This project is developed for educational and portfolio purposes.
