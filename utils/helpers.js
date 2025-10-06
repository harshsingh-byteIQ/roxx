export const formatPhoneNumber = (phone) => {
  return phone.replace(/\D/g, '');
};

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const paginate = (model, page = 1, limit = 10, query = {}) => {
  const skip = (page - 1) * limit;
  
  return model.find(query)
    .skip(skip)
    .limit(limit)
    .then(data => {
      return model.countDocuments(query).then(total => ({
        data,
        total,
        page,
        pages: Math.ceil(total / limit)
      }));
    });
};