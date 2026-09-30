import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'https://api.universities.com.br',
});

const fallbackAxiosInstance = axios.create({
  baseURL: 'https://raw.githubusercontent.com',
  timeout: 15000,
});

const filterUniversitiesResponse = (university) => {
  const {
    id,
    full_name: fullName,
    name,
    ibge,
    city,
    uf,
    zipcode,
    street,
    number,
    neighborhood,
    phone,
  } = university;

  return {
    id,
    full_name: fullName,
    name,
    ibge,
    city,
    uf,
    zipcode,
    street,
    number,
    neighborhood,
    phone,
  };
};

export const getUniversities = async () => {
  const endpoint = '/universities';

  let body;

  try {
    ({ data: body } = await axiosInstance.get(endpoint));
  } catch (error) {
    const { data: allUniversities } = await fallbackAxiosInstance.get(
      '/Hipo/university-domains-list/master/world_universities_and_domains.json'
    );

    const fallbackBody = allUniversities.filter(
      (university) => university.alpha_two_code === 'BR'
    );

    body = fallbackBody.map((university) => ({
      id: university.domains?.[0] || university.name,
      full_name: university.name,
      name: university.name,
      ibge: null,
      city: null,
      uf: null,
      zipcode: null,
      street: null,
      number: null,
      neighborhood: null,
      phone: null,
    }));
  }

  return body.map(filterUniversitiesResponse);
};

export const getUniversitiesById = async (id) => {
  const endpoint = `/universities/${id}`;

  let body;

  try {
    ({ data: body } = await axiosInstance.get(endpoint));
  } catch (error) {
    const universities = await getUniversities();
    return (
      universities.find((university) => String(university.id) === String(id)) ||
      null
    );
  }

  const data = filterUniversitiesResponse(body);

  if (JSON.stringify(data) === '{}' || !data) {
    return null;
  }

  return data;
};
