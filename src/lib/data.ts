export type Person = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  city: string;
  company: string;
};

export const sampleData: Person[] = [
  { id: 1, first_name: "John", last_name: "Doe", email: "john.doe@example.com", city: "New York", company: "Innovate Inc." },
  { id: 2, first_name: "Jane", last_name: "Smith", email: "jane.smith@example.com", city: "London", company: "Solutions Co." },
  { id: 3, first_name: "Jon", last_name: "Doe", email: "john.doe@example.com", city: "New York", company: "Innovate Inc." },
  { id: 4, first_name: "Peter", last_name: "Jones", email: "peter.jones@example.com", city: "Paris", company: "TechCorp" },
  { id: 5, first_name: "Mary", last_name: "Johnson", email: "mary.j@web.com", city: "Tokyo", company: "Global LLC" },
  { id: 6, first_name: "Jane", last_name: "Smith", email: "jane.smith@example.com", city: "London", company: "Solutions Co." },
  { id: 7, first_name: "Peter", last_name: "Jones", email: "p.jones@example.com", city: "Paris", company: "Tech Corp" },
  { id: 8, first_name: "Maria", last_name: "Johnson", email: "mary.j@web.com", city: "Tokyo", company: "Global LLC" },
  { id: 9, first_name: "Sam", last_name: "Wilson", email: "sam.wilson@mail.net", city: "Sydney", company: "Data Systems" },
  { id: 10, first_name: "Samantha", last_name: "Willson", email: "s.wilson@mail.net", city: "Sydney", company: "Data Systems" },
  { id: 11, first_name: "Chris", last_name: "Green", email: "chris.g@email.com", city: "Berlin", company: "Eco-Friendly Ltd." },
  { id: 12, first_name: "Christina", last_name: "Greene", email: "chris.g@email.com", city: "Berlin", company: "Eco Friendly Ltd." },
  { id: 13, first_name: "David", last_name: "Brown", email: "d.brown@internet.com", city: "Toronto", company: "Web Services" },
  { id: 14, first_name: "Robert", last_name: "White", email: "rob.white@domain.org", city: "Moscow", company: "Cybernetics" },
  { id: 15, first_name: "Roberto", last_name: "White", email: "rob.white@domain.org", city: "Moscow", company: "Cybernetics" },
];

export const initialColumns = [
  { key: "id", label: "ID" },
  { key: "first_name", label: "First Name" },
  { key: "last_name", label: "Last Name" },
  { key: "email", label: "Email" },
  { key: "city", label: "City" },
  { key: "company", label: "Company" },
];
