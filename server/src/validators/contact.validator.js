const { z } = require('zod');

const contactSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Please provide a valid email'),
    subject: z.string().max(300, 'Subject too long').optional(),
    message: z.string().min(10, 'Message must be at least 10 characters').max(5000, 'Message too long'),
});

module.exports = { contactSchema };
